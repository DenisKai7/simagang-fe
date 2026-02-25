import Image from 'next/image';
import Link from 'next/link';
import '../styles/demo/landing.scss';

export const metadata = {
  title: 'Sistem Magang - Program Magang Perusahaan'
};

export default function LandingPage() {
  return (
    <main className="landing-container">
      <header className="landing-header">
        <div className="logo">
          <Image src="/demo/images/landing/CLYROVA_PNG.png" alt="Sistem Magang" width={40} height={40} />
            <span>Sistem Magang By Clyrova</span>
        </div>
        <nav className="nav">
          <Link href="#program">Program</Link>
          <Link href="#benefit">Manfaat</Link>
          <Link href="#timeline">Timeline</Link>
          <Link href="#faq">FAQ</Link>
          <Link href="/auth/login"><button className="btn btn-primary">Masuk</button></Link>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-left">
          <h1>Program Magang Profesional untuk Mahasiswa dan Fresh Graduates</h1>
          <p>Gabung dengan perusahaan mitra kami untuk pengalaman kerja nyata, mentoring dari profesional, dan kesempatan berkarier setelah magang.</p>

          <div className="cta">
            <Link href="/auth/register"><button className="btn btn-primary">Daftar Sekarang</button></Link>
            <Link href="/auth/login"><button className="btn btn-outline">Sudah punya akun? Masuk</button></Link>
          </div>

          <ul className="hero-highlights">
            <li>Durasi fleksibel: 1—6 bulan</li>
            <li>Mentoring & evaluasi berkala</li>
            <li>Sertifikat resmi & rekomendasi kerja</li>
          </ul>
        </div>

        <div className="hero-right">
          <Image src="/demo/images/landing/mockup-desktop.svg" alt="Ilustrasi Program" width={520} height={380} />
        </div>
      </section>

      <section id="benefit" className="benefits">
        <div className="container">
          <h2>Manfaat Program</h2>
          <div className="benefit-grid">
            <article className="benefit">
              <Image src="/demo/images/landing/free.svg" alt="Experience" width={64} height={64} />
              <h3>Pengalaman Nyata</h3>
              <p>Kerjakan proyek nyata yang meningkatkan portofolio Anda.</p>
            </article>

            <article className="benefit">
              <Image src="/demo/images/landing/startup.svg" alt="Mentor" width={64} height={64} />
              <h3>Mentor Profesional</h3>
              <p>Belajar dari mentor berpengalaman dan dapatkan feedback konstruktif.</p>
            </article>

            <article className="benefit">
              <Image src="/demo/images/landing/enterprise.svg" alt="Certificate" width={64} height={64} />
              <h3>Sertifikat & Rekomendasi</h3>
              <p>Terima sertifikat resmi dan rekomendasi jika memenuhi kriteria.</p>
            </article>
          </div>
        </div>
      </section>

      <section id="timeline" className="timeline">
        <div className="container">
          <h2>Cara Kerja Program</h2>
          <ol className="timeline-list">
            <li><strong>Daftar</strong> — Isi formulir dan unggah CV/portofolio.</li>
            <li><strong>Seleksi</strong> — Tim kami meninjau dan mengundang untuk wawancara.</li>
            <li><strong>Magang</strong> — Bekerja pada proyek nyata dengan mentor.</li>
            <li><strong>Sertifikat</strong> — Dapatkan sertifikat dan evaluasi akhir.</li>
          </ol>
        </div>
      </section>

      <section className="testimonials">
        <div className="container">
          <h2>Testimoni Peserta</h2>
          <div className="testi-grid">
            <blockquote className="testi">
              <p>"Program ini benar-benar membantu saya memahami proses kerja di industri. Mentor sangat suportif."</p>
              <cite>— Siti, Peserta 2025</cite>
            </blockquote>

            <blockquote className="testi">
              <p>"Proyek yang diberikan relevan dan bisa langsung dimasukkan ke portofolio saya."</p>
              <cite>— Budi, Peserta 2024</cite>
            </blockquote>
          </div>
        </div>
      </section>

      <section id="faq" className="faq">
        <div className="container">
          <h2>FAQ</h2>
          <details>
            <summary>Apa syarat pendaftaran?</summary>
            <p>Terbuka untuk mahasiswa aktif dan fresh graduates. Siapkan CV dan portofolio atau contoh pekerjaan.</p>
          </details>

          <details>
            <summary>Apakah ada insentif?</summary>
            <p>Beberapa perusahaan mitra menyediakan uang saku; informasi akan disampaikan pada tahap seleksi.</p>
          </details>
        </div>
      </section>

      <section className="cta-banner">
        <div className="container">
          <h3>Siap bergabung?</h3>
          <div>
            <Link href="/auth/register"><button className="btn btn-primary">Daftar Sekarang</button></Link>
            <Link href="/auth/login"><button className="btn btn-outline">Masuk</button></Link>
          </div>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="container">
          <div>© 2026 Sistem Magang</div>
          <div>Kontak: <a href="mailto:info@sistem-magang.test">info@sistem-magang.test</a></div>
        </div>
      </footer>
    </main>
  );
}
