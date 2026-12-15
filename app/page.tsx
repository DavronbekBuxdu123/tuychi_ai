export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-6xl flex-col px-6 sm:px-12">
      <header className="flex items-center justify-between border-b border-bronze/20 py-6">
        <a href="/" className="text-xl font-bold">To‘ychi <span className="text-bronze">AI</span></a>
        <span className="text-sm font-medium text-bronze">Buxorodan butun O‘zbekistonga</span>
      </header>
      <section className="flex flex-1 flex-col justify-center py-20">
        <h1 className="max-w-4xl font-serif text-5xl leading-tight tracking-tight sm:text-7xl">
          Orzuingizdagi tadbirni oson tashkil eting!
        </h1>
        <p className="mt-6 max-w-xl text-lg text-bronze">
          Har qanday tadbir. Barcha xizmatlar. Bitta platforma.
        </p>
      </section>
    </main>
  );
}
