import Image from "next/image";
import PostsHome from "./components/PostsHome";

export default async function HomePage() {
  return (
    <main className="vr-page min-h-screen">
      <section className="vr-hero rounded-2xl mt-5 md:mt-8 p-0 md:p-0">
        <div className="w-full h-full flex items-center justify-center">
          <Image
            src="/brand/hero.png"
            alt="Hero do site"
            width={1600}
            height={900}
            priority
            className="rounded-xl shadow-strong w-full h-auto object-cover"
          />
        </div>
      </section>
{/** VR CTA START **/}
<div className="vr-cta-row">
  <a href="/posts" className="btn-secondary">Ver todos os posts</a>
  <a href="/reels" className="btn-secondary">Reels</a>
</div>
{/** VR CTA END **/}

      <div className="container py-6">
        <PostsHome />
      </div>
    </main>
  );
}