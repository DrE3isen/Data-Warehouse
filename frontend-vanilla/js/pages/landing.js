import { $, $$, enter, loop, moving } from '../ui.js'

const HTML = `
<div class="min-h-screen bg-[#F3EBDD] font-['Inter',system-ui,sans-serif] text-[#30251D] [&_h1]:text-[#30251D] [&_h2]:text-[#30251D] [&_h3]:text-[#30251D]">
    <div class="bg-[#E5D6BF] px-4 py-2 text-center text-sm text-muted">A Data Warehouse course project. <a href="#/compare" class="text-[#65452F] hover:underline">See the comparison →</a></div>
    <header class="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-5 py-4">
      <span class="flex items-center gap-2 font-bold"><span class="grid h-8 w-8 place-items-center rounded-md border-[3px] border-[#30251D] bg-card font-extrabold">B</span>B-Tree Indexing</span>
      <nav class="order-last flex w-full justify-center gap-6 text-sm font-medium md:order-none md:w-auto">
        <button data-go="top">Home</button>
        <button data-go="about">About</button>
        <a href="#/algorithms">Algorithms</a>
        <button data-go="features">Features</button>
      </nav>
      <a href="#/algorithms" class="rounded-lg bg-[#65452F] font-semibold text-card transition hover:bg-[#30251D] px-4 py-2 text-sm">Get Started</a>
    </header>

    <main class="mx-auto grid max-w-[1000px] items-center gap-8 px-5 py-10 md:grid-cols-2 lg:py-16">
      <div data-hero>
        <h1 class="font-['Inter'] text-5xl font-extrabold leading-[1] tracking-[-0.04em] lg:text-6xl">Discover a Smarter Way to Search Data</h1>
        <p class="mt-5 text-lg leading-relaxed text-muted lg:text-xl">Explore the power of database indexing through interactive search algorithms, B-Tree visualization, and performance analysis.</p>
        <div class="mt-7 flex flex-wrap gap-3">
          <a href="#/algorithms" class="rounded-lg bg-[#65452F] font-semibold text-card transition hover:bg-[#30251D] px-5 py-3">Explore the System</a>
          <button data-go="about" class="rounded-lg bg-[#E5D6BF] font-semibold text-[#30251D] transition hover:bg-[#C4A783] px-5 py-3">Learn More</button>
        </div>
      </div>
      <svg viewBox="0 0 440 370" class="mx-auto w-full max-w-[460px]" role="img" aria-label="A friendly B-tree node connected to its child nodes">
    <defs><pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#E5D6BF" /><circle cx="3" cy="3" r="1.4" fill="#786653" /></pattern></defs>
    <path stroke="#30251D" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M150 205Q95 225 85 268 M220 215V280 M290 205Q345 225 355 268" />
    <rect stroke="#30251D" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" x="100" y="85" width="240" height="135" rx="34" fill="url(#dots)" />
    <path stroke="#30251D" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" d="M180 85v135 M260 85v135" fill="none" />
    <rect x="189" y="105" width="62" height="90" rx="18" fill="#FAF7F0" /><path stroke="#30251D" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M199 126q8 -8 16 0 M225 126q8 -8 16 0 M208 135v3 M232 135v3 M221 136l-6 22h10 M207 170q12 8 24 -1"/>
    <g font-size="26" font-weight="800" text-anchor="middle" fill="#30251D"><text x="140" y="163">107</text><text x="300" y="163">115</text></g>
    <path stroke="#30251D" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="#B08D57" d="M175 85q3 -48 45 -48t45 48z M162 85h116" />
    <g data-float="0.2"><circle cx="70" cy="70" r="52" fill="#96734F" /><g stroke="#30251D" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="#FAF7F0"><circle cx="63" cy="63" r="23" /><path d="M80 80l20 20" /></g></g>
    <g data-float="0.35"><circle stroke="#30251D" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" cx="375" cy="70" r="48" fill="#FAF7F0" /><path stroke="#30251D" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M354 54q8 -8 16 0 M380 54q8 -8 16 0 M363 63v3 M387 63v3 M376 64l-6 22h10 M362 98q12 8 24 -1"/></g>
    <g data-float="0.5"><circle stroke="#30251D" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" cx="85" cy="310" r="46" fill="#FAF7F0" /><path stroke="#30251D" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M64 293q8 -8 16 0 M90 293q8 -8 16 0 M73 302v3 M97 302v3 M86 303l-6 22h10 M72 337q12 8 24 -1"/></g>
    <g data-float="0.3"><rect stroke="#30251D" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" x="180" y="280" width="80" height="55" rx="12" fill="#FAF7F0" /><path stroke="#30251D" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" d="M207 280v55 M234 280v55" /></g>
    <g data-float="0.45"><circle cx="355" cy="310" r="52" fill="#C4A783" /><rect stroke="#30251D" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" x="330" y="286" width="48" height="48" rx="4" fill="#FAF7F0" /><path stroke="#30251D" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M340 310l11 11 29 -36" /></g>
  </svg>
    </main>

    <section class="mx-auto max-w-[1000px] px-5 pb-12 text-center">
      <p class="text-sm">Operations you can explore</p>
      <div class="mt-5 grid grid-cols-2 gap-5 text-xl font-extrabold tracking-tight md:grid-cols-4 md:text-2xl">
        <span>Exact lookup</span><span>Range scan</span><span>Multi-condition</span><span>Insertion</span>
      </div>
    </section>

    <section id="about" class="border-t border-[#D8C7AD] bg-card px-5 py-16">
      <div class="mx-auto max-w-[1000px]">
        <h2 class="font-['Inter'] text-3xl font-extrabold tracking-tight">Two ways to find a record</h2>
        <div class="mt-6 grid gap-6 text-lg text-muted md:grid-cols-2">
          <p><b class="text-[#30251D]">Linear Scan</b> reads records one after another. It needs no index, but its work grows with the size of the table.</p>
          <p><b class="text-[#30251D]">B-Tree Indexing</b> follows sorted keys from the root toward a leaf, skipping the branches that cannot hold the value.</p>
        </div>
      </div>
    </section>

    <section id="features" class="px-5 py-16">
      <div class="mx-auto grid max-w-[1000px] gap-4 sm:grid-cols-2">
        <a href="#/algorithms" class="rounded-xl border border-[#D8C7AD] bg-card p-6 transition hover:-translate-y-1 hover:shadow-lg"><h3 class="font-['Inter'] text-xl font-bold">Search</h3><p class="mt-2 text-muted">Look up one employee ID, a range of IDs, or several conditions.</p></a><a href="#/app/btree/insert" class="rounded-xl border border-[#D8C7AD] bg-card p-6 transition hover:-translate-y-1 hover:shadow-lg"><h3 class="font-['Inter'] text-xl font-bold">Insert</h3><p class="mt-2 text-muted">Add a record through a validated form.</p></a><a href="#/app/btree/tree" class="rounded-xl border border-[#D8C7AD] bg-card p-6 transition hover:-translate-y-1 hover:shadow-lg"><h3 class="font-['Inter'] text-xl font-bold">Visualize</h3><p class="mt-2 text-muted">See how keys and nodes connect in a B-Tree.</p></a><a href="#/compare" class="rounded-xl border border-[#D8C7AD] bg-card p-6 transition hover:-translate-y-1 hover:shadow-lg"><h3 class="font-['Inter'] text-xl font-bold">Compare</h3><p class="mt-2 text-muted">Put Linear Scan and B-Tree Indexing side by side.</p></a>
      </div>
    </section>
  </div>`

export function landing(root) {
  root.innerHTML = HTML
  $$('[data-go]', root).forEach((b) => b.addEventListener('click', () =>
    b.dataset.go === 'top' ? scrollTo({ top: 0, behavior: 'smooth' }) : $(`#${b.dataset.go}`).scrollIntoView({ behavior: 'smooth' })))
  enter($('[data-hero]', root), { y: 20, duration: 600 })
  $$('[data-float]', root).forEach((g) => {
    const delay = +g.dataset.float
    g.style.transformBox = 'fill-box'
    g.style.transformOrigin = 'center'
    enter(g, { scale: 0.7, delay: delay * 1000 })
    if (moving()) loop(g, { transform: ['translateY(0)', 'translateY(-7px)', 'translateY(0)'] }, (4 + delay * 3) * 1000, delay * 1000)
  })
}
