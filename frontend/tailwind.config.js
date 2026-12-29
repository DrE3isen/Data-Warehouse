export default { content: ['./index.html','./src/**/*.{js,jsx}'],
 theme: { extend: { colors: Object.fromEntries(['bg','surface','card','primary','secondary','caramel','ink','muted','edge','gold'].map((c) => [c, `rgb(var(--${c}) / <alpha-value>)`])),
 fontFamily: { sans:['"IBM Plex Sans"','system-ui','sans-serif'], display:['Sora','system-ui','sans-serif'] } } } }
