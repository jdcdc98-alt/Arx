// Filtro previo al render: bloquea nombres famosos y personajes con dueño.
// Es una primera barrera. No entiende parecidos visuales; para eso están los reportes.

type Termino = {
  nombre: string;
  // "exacta": solo la palabra completa. Para nombres cortos o que chocan con palabras comunes.
  // Sin eso, también se bloquea pegado a otra cosa ("xXNarutoXx").
  exacta?: boolean;
};

const lista = (nombres: string, exacta = false): Termino[] => nombres.split(',').map((n) => ({nombre: n.trim(), exacta}));

const TERMINOS: Termino[] = [
  // Juegos
  ...lista('Roblox, Minecraft, Fortnite, Pokémon, Pikachu, Charizard, Super Mario, Mario Bros, Luigi Bros, Princesa Peach, Bowser, Zelda, Sonic, Among Us, Huggy Wuggy, Poppy Playtime, Freddy Fazbear, Five Nights at Freddy, Kratos, Lara Croft, Master Chief, Brawl Stars, Free Fire, Genshin'),
  ...lista('Herobrine, Slenderman'),
  // Anime
  ...lista('Naruto, Sasuke, Kakashi, Hinata Hyuga, Goku, Vegeta, Dragon Ball, Luffy, Roronoa Zoro, One Piece, Tanjiro, Nezuko, Demon Slayer, Kimetsu, Gojo Satoru, Satoru Gojo, Jujutsu Kaisen, Sukuna, Itadori, Eren Jaeger, Eren Yeager, Mikasa Ackerman, Levi Ackerman, Inuyasha, Sailor Moon, Doraemon, Totoro, Hatsune Miku, Death Note, Light Yagami, Killua, Izuku Midoriya, Bakugo, Chainsaw Man, Boku no Hero'),
  ...lista('Gojo, Zoro, Denji, Deku, Bleach', true),
  // Cine, series y cómics
  ...lista('Spiderman, Spider-Man, Hombre Araña, Batman, Superman, Wonder Woman, Mujer Maravilla, Iron Man, Deadpool, Wolverine, Avengers, Vengadores, Capitán América, Thanos, Mickey Mouse, Minnie Mouse, Pato Donald, Elsa de Arendelle, Elsa Frozen, Buzz Lightyear, Shrek, Bob Esponja, SpongeBob, Patricio Estrella, Harry Potter, Voldemort, Hermione, Darth Vader, Star Wars, Baby Yoda, Barbie, Hello Kitty, Peppa Pig, Bluey, Paw Patrol, Ladybug y Cat Noir, Homero Simpson, Bart Simpson, Los Simpson, Chavo del 8, Chavo del Ocho, Chapulín Colorado, Kiko del Chavo, Godzilla, King Kong, Merlina Addams, Wednesday Addams, Stranger Things, Pennywise, Freddy Krueger, Chucky, Annabelle, Skibidi, Labubu'),
  ...lista('Hulk, Goofy, Yoda, Joker, Thor, Marvel, Disney, Pixar, Nintendo', true),
  // Personas y marcas de creadores
  ...lista('Lionel Messi, Leo Messi, Cristiano Ronaldo, Neymar, Mbappé, Taylor Swift, Bad Bunny, Shakira, Karol G, Peso Pluma, Feid Ferxxo, Billie Eilish, Ariana Grande, Selena Gomez, Justin Bieber, Dua Lipa, Kim Kardashian, Elon Musk, Donald Trump, MrBeast, Ibai Llanos, AuronPlay, ElRubius, Rubiusomg, Vegetta777, TheGrefg, Mikecrack, Fernanfloo, LuisitoComunica, Dross Rotzank, BTS Jungkook, Jungkook, Blackpink'),
  ...lista('Messi, CR7, BTS, Coca Cola, TikTok, Netflix, Nike, Adidas', true),
];

const PARECIDAS: Record<string, string> = {'0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '8': 'b', '@': 'a', $: 's', '!': 'i', '|': 'i', '€': 'e'};
// Letras cirílicas y griegas que se ven igual que las latinas.
const GEMELAS: Record<string, string> = {а: 'a', е: 'e', о: 'o', р: 'p', с: 'c', х: 'x', у: 'y', к: 'k', н: 'h', т: 't', м: 'm', в: 'b', і: 'i', ѕ: 's', ј: 'j', α: 'a', ο: 'o', ε: 'e', κ: 'k', ι: 'i', υ: 'u', ν: 'v', ρ: 'p', τ: 't'};

const base = (t: string) =>
  t
    .normalize('NFKD')
    .replace(/[\p{M}\p{Cf}]/gu, '')
    .toLowerCase()
    .replace(/./gu, (c) => GEMELAS[c] ?? c);
const sinRepetir = (t: string) => t.replace(/(.)\1+/gu, '$1');
const palabras = (t: string) => t.split(/[^a-z0-9]+/).filter(Boolean).map(sinRepetir);

const variantes = (texto: string) => {
  const b = base(texto);
  const traducir = (uno: string) => b.replace(/[0134578@$!|€]/g, (c) => (c === '1' ? uno : PARECIDAS[c]));
  // Tal cual, con números como letras ("n4rut0", "1" puede ser i o l), y sin números ("goku99").
  return [b, traducir('i'), traducir('l'), b.replace(/[0-9]/g, '')].map(palabras);
};

const PREPARADOS = TERMINOS.map((t) => {
  const p = palabras(base(t.nombre));
  return {...t, pegado: sinRepetir(p.join('')), frase: ` ${p.join(' ')} `};
});

export type ResultadoFiltro = {permitido: true} | {permitido: false; termino: string; campo: string};

export const revisarTextos = (campos: Record<string, string>): ResultadoFiltro => {
  for (const [campo, texto] of Object.entries(campos)) {
    for (const ps of variantes(texto)) {
      const frase = ` ${ps.join(' ')} `;
      const pegado = sinRepetir(ps.join(''));
      // Letras sueltas separadas ("N a r u t o") se juntan; una frase normal se revisa palabra por palabra,
      // para no inventar nombres en la unión de dos palabras inocentes.
      const deletreado = ps.length > 1 && ps.every((p) => p.length <= 2);
      for (const t of PREPARADOS) {
        const toca = t.exacta
          ? frase.includes(t.frase) || (deletreado && pegado === t.pegado)
          : frase.includes(t.frase) || ps.some((p) => p.includes(t.pegado)) || (deletreado && pegado.includes(t.pegado)) || pegado === t.pegado;
        if (toca) return {permitido: false, termino: t.nombre, campo};
      }
    }
  }
  return {permitido: true};
};
