export const sprites={sling:[0,0,398,416],plane:[406,0,429,416],coins:[841,0,413,416],gem:[0,426,398,401],chest:[405,426,434,401],ads:[843,426,411,401],shop:[0,837,398,417],card:[403,837,435,417],coin:[842,837,412,417]}
export const paths={
 gear:'<path fill="white" stroke="#16457d" stroke-width="3" fill-rule="evenodd" d="M40 4H60L64 16L72 20L84 15L94 32L85 43V56L94 67L84 85L72 80L63 84L60 96H40L37 84L27 80L16 85L6 67L15 56V43L6 32L16 15L28 20L36 16ZM50 32a18 18 0 1 0 .001 36A18 18 0 0 0 50 32"/>',
 lock:'<path fill="none" stroke="black" stroke-width="10" d="M27 45V30a23 23 0 1 1 46 0V45"/><rect x="12" y="37" width="76" height="57" rx="8" fill="black"/><circle cx="50" cy="65" r="9" fill="#999"/>',
 tick:'<path fill="none" stroke="white" stroke-linecap="round" stroke-linejoin="round" stroke-width="16" d="M14 49L40 78L87 21"/>',
 pin:'<path fill="#f42535" stroke="white" stroke-width="4" d="M50 96Q15 55 15 39A35 35 0 1 1 85 39Q85 55 50 96"/><circle cx="50" cy="39" r="14" fill="#b01628" stroke="white" stroke-width="7"/>',
 star:'<path fill="#ffd52a" stroke="#ad4c00" stroke-width="5" stroke-linejoin="round" d="M50 3L65 34L97 38L74 62L80 95L50 79L20 95L26 62L3 38L35 34Z"/>',
 mark:'<path fill="white" stroke="#2952bd" stroke-width="4" d="M41 35Q50 -26 59 35L95 62V72L59 63L57 79L69 89L68 96L50 92L32 96L31 89L43 79L41 63L5 72V62Z"/>',
 multi:'<path stroke="#156110" stroke-width="23" stroke-linecap="round" d="M20 20L80 80M80 20L20 80"/><path stroke="#4df01f" stroke-width="16" stroke-linecap="round" d="M20 18L80 78M80 18L20 78"/>',
 sound:'<path fill="white" d="M8 36H26L53 11V89L26 64H8Z"/><path fill="none" stroke="white" stroke-width="7" d="M64 31Q84 51 64 69M73 16Q108 51 73 84"/>',
 music:'<path fill="white" d="M28 21L84 10V71A16 15 0 1 1 74 57V30L38 38V78A16 15 0 1 1 28 64Z"/>',
 vibrate:'<g transform="rotate(-36 50 50)" fill="none" stroke="white" stroke-width="6"><rect x="28" y="10" width="44" height="80" rx="6"/><path d="M30 76H70M16 28V62M5 37V54M84 28V62M95 37V54"/></g>',
 restore:'<path d="M21 37H79L85 86H15ZM34 37V27a16 16 0 1 1 32 0V37M62 55a15 15 0 1 0 0 15M62 43V57H49" fill="none" stroke="white" stroke-width="7"/>',
 globe:'<g stroke="white" stroke-width="6" fill="none"><circle cx="50" cy="50" r="40"/><ellipse cx="50" cy="50" rx="19" ry="40"/><path d="M12 39H88M12 61H88"/></g>',
 speed:'<path d="M14 66A39 39 0 1 1 86 66" stroke="#65efff" stroke-width="8" fill="none"/>'+Array.from({length:11},(_,i)=>`<path transform="rotate(${-108+i*21.6} 50 50)" d="M50 8V16" stroke="white" stroke-width="2.3"/>`).join(''),
 prop:'<g fill="#ced9e8" stroke="#223551" stroke-width="4">'+[0,120,240].map(a=>`<path transform="rotate(${a} 50 50)" d="M49 51Q20 1 49 2Q67 2 53 51Z"/>`).join('')+'<circle cx="50" cy="50" r="11" fill="#ff5336"/></g>'
}
