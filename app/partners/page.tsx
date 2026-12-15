import Link from "next/link";

export default function Partners() {
  return <main className="page-width py-14">
    <h1 className="max-w-3xl font-serif text-5xl">To‘ychi AI hamkoriga aylaning</h1>
    <p className="mt-4 max-w-2xl text-stone-700">Xizmatlaringizni katalogga joylang, bo‘sh vaqtlarni belgilang va mijozlardan bron so‘rovlarini qabul qiling. Hisobni administrator ko‘rib chiqadi.</p>
    <Link className="primary-button mt-6" href="/register?kind=business">Hamkor sifatida ro‘yxatdan o‘tish</Link>
  </main>;
}
