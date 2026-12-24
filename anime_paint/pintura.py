"""Color de Anime Paint: pocos tonos con corte seco, sombras con forma de pliegue y los pases que usa la tinta."""
import bpy


def rgb(h):
    h = h.lstrip("#")
    return tuple((c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))) + (1,)


def tono(nombre, tonos, pliegue=.3, escala=(9, 9, 1.6), corte=.30, veta=0.):
    """tonos: colores de sombra a luz. pliegue: cuánto deforman la sombra los pliegues. veta: trazos finos de tinta.
    pliegue=None: color plano, sin luz (rasgos de la cara, tinta pura)."""
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    n.clear()
    sal, em = n.new("ShaderNodeOutputMaterial"), n.new("ShaderNodeEmission")
    l.new(em.outputs[0], sal.inputs[0])
    idn, aov = n.new("ShaderNodeAttribute"), n.new("ShaderNodeOutputAOV")
    idn.attribute_name, aov.aov_name = "ident", "ident"
    l.new(idn.outputs["Color"], aov.inputs["Color"])
    if pliegue is None:
        em.inputs[0].default_value = rgb(tonos[0])
        return m

    def cuenta(op, a, b=0.):
        x = n.new("ShaderNodeMath")
        x.operation = op
        for s, v in zip(x.inputs, (a, b)):
            l.new(v, s) if hasattr(v, "links") else setattr(s, "default_value", v)
        return x.outputs[0]

    def ruido(k, w, detalle):
        t, q = n.new("ShaderNodeTexNoise"), n.new("ShaderNodeVectorMath")
        t.noise_dimensions = "4D"
        t.inputs["W"].default_value, t.inputs["Scale"].default_value, t.inputs["Detail"].default_value = w, 1, detalle
        q.operation = "MULTIPLY"
        q.inputs[1].default_value = k
        l.new(at.outputs["Vector"], q.inputs[0])
        l.new(q.outputs[0], t.inputs["Vector"])
        return t.outputs[0]
    at = n.new("ShaderNodeAttribute")
    at.attribute_name = "flujo"
    d, r = n.new("ShaderNodeBsdfDiffuse"), n.new("ShaderNodeShaderToRGB")
    d.inputs[0].default_value = (1, 1, 1, 1)
    l.new(d.outputs[0], r.inputs[0])
    valor = r.outputs[0]
    if pliegue:
        valor = cuenta("ADD", valor, cuenta("MULTIPLY", cuenta("SUBTRACT", ruido(escala, 2.3, 1.5), .5), pliegue * 2))
    if veta:
        fino = ruido(tuple(e * 2.2 for e in escala[:2]) + (escala[2] * .7,), 7.1, 2)
        valor = cuenta("SUBTRACT", valor, cuenta("LESS_THAN", cuenta("ABSOLUTE", cuenta("SUBTRACT", fino, .5)), veta))
    valor = cuenta("DIVIDE", cuenta("ADD", valor, .25), 1.5)  # deja sitio a los pliegues por debajo de cero
    mapa = n.new("ShaderNodeValToRGB")
    mapa.color_ramp.interpolation = "CONSTANT"
    e = mapa.color_ramp.elements
    e[0].color = rgb(tonos[0])
    cortes = corte if isinstance(corte, (list, tuple)) else [corte + i * .36 for i in range(len(tonos) - 1)]
    cortes = [(c + .25) / 1.5 for c in cortes]
    e[1].position, e[1].color = cortes[0], rgb(tonos[1])
    for p, c in zip(cortes[1:], tonos[2:]):
        e.new(p).color = rgb(c)
    l.new(valor, mapa.inputs[0])
    l.new(mapa.outputs[0], em.inputs[0])
    return m


def preparar(ancho, alto, muestras=8):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    r = s.render
    r.engine = "BLENDER_EEVEE"
    r.resolution_x, r.resolution_y, r.resolution_percentage = ancho, alto, 100
    r.film_transparent = True
    r.use_persistent_data = True
    s.eevee.taa_render_samples = muestras
    s.view_settings.view_transform = "Standard"
    f = r.image_settings
    if hasattr(f, "media_type"):
        f.media_type = "MULTI_LAYER_IMAGE"
    f.file_format, f.color_depth = "OPEN_EXR_MULTILAYER", "16"
    vl = s.view_layers[0]
    vl.use_pass_z = vl.use_pass_normal = True
    a = vl.aovs.add()
    a.name, a.type = "ident", "COLOR"
    s.world = bpy.data.worlds.new("mundo")
    s.world.use_nodes = True
    s.world.node_tree.nodes["Background"].inputs[1].default_value = 0
    luz = bpy.data.lights.new("sol", "SUN")
    luz.energy, luz.angle = 3.14, 0.002
    sol = bpy.data.objects.new("sol", luz)
    cam = bpy.data.objects.new("camara", bpy.data.cameras.new("camara"))
    s.collection.objects.link(sol), s.collection.objects.link(cam)
    s.camera = cam
    return s, cam, sol
