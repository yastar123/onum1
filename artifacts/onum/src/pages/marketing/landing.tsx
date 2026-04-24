import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Sparkles,
  Zap,
  Shield,
  Globe,
  Lock,
  Code2,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const POPULAR_SERVICES = [
  { name: "WhatsApp", price: "6.500" },
  { name: "Telegram", price: "4.500" },
  { name: "Google", price: "7.500" },
  { name: "Instagram", price: "7.500" },
  { name: "TikTok", price: "6.500" },
  { name: "Facebook", price: "6.500" },
  { name: "Twitter / X", price: "9.500" },
  { name: "Discord", price: "5.500" },
  { name: "Shopee", price: "5.500" },
  { name: "Gojek", price: "5.500" },
  { name: "OpenAI", price: "12.500" },
  { name: "PayPal", price: "12.500" },
];

const FAQS = [
  {
    q: "Apakah nomor bisa digunakan untuk WhatsApp / Telegram / Gmail?",
    a: "Ya. ONum menyediakan nomor virtual untuk verifikasi ratusan layanan termasuk WhatsApp, Telegram, Gmail, Instagram, TikTok, Shopee, OpenAI, dan banyak lagi.",
  },
  {
    q: "Berapa lama saya menerima OTP?",
    a: "Rata-rata 5-30 detik setelah Anda meminta SMS. Dashboard akan otomatis menampilkan kode begitu masuk ke nomor.",
  },
  {
    q: "Bagaimana jika SMS tidak masuk?",
    a: "Saldo otomatis dikembalikan secara penuh jika SMS tidak masuk dalam 20 menit atau Anda membatalkan pesanan.",
  },
  {
    q: "Metode pembayaran apa saja yang didukung?",
    a: "QRIS (GoPay, OVO, DANA, ShopeePay, LinkAja), Transfer Bank (BCA, Mandiri, BRI), dan Crypto (USDT TRC20).",
  },
  {
    q: "Apakah ada API untuk integrasi?",
    a: "Ya. Setiap akun mendapat API key unik untuk integrasi. Cocok untuk developer, marketer, dan power user.",
  },
];

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-50px" },
  transition: { duration: 0.5 },
};

export default function Landing() {
  return (
    <div className="flex flex-col">
      <div className="bg-primary/10 py-2 text-center text-sm font-medium text-primary border-b border-primary/20 flex items-center justify-center gap-2">
        <Sparkles className="h-3.5 w-3.5" />
        ONum V1 telah rilis. Daftar sekarang dan dapatkan API key gratis.
      </div>

      {/* Hero */}
      <section className="py-20 md:py-32 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/20 via-background to-background pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-primary/10 blur-3xl pointer-events-none" />

        <div className="container max-w-5xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-semibold text-primary mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              Sistem online — uptime 99.9%
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 text-balance leading-[1.05]">
              Beli Nomor Virtual OTP <br className="hidden md:block" />
              <span className="bg-gradient-to-r from-primary to-emerald-400 bg-clip-text text-transparent">
                Cepat, Murah, Otomatis.
              </span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
              Infrastruktur premium untuk menerima SMS &amp; kode OTP dari ratusan layanan
              global. Cocok untuk developer, marketer, dan power user yang menjaga privasi.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
              <Link href="/register">
                <Button
                  size="lg"
                  className="h-12 px-7 text-base w-full sm:w-auto shadow-lg shadow-primary/25"
                >
                  Mulai Sekarang
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
              <Link href="/#services">
                <Button
                  size="lg"
                  variant="outline"
                  className="h-12 px-7 text-base w-full sm:w-auto"
                >
                  Lihat Layanan
                </Button>
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                Tanpa biaya bulanan
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                Refund otomatis
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                Support 24/7
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 px-4 border-y bg-muted/30">
        <div className="container max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { v: "200+", l: "Layanan Didukung" },
            { v: "50+", l: "Negara" },
            { v: "<30s", l: "Rata-rata SMS Masuk" },
            { v: "99.9%", l: "Uptime API" },
          ].map((s) => (
            <div key={s.l}>
              <div className="text-3xl md:text-4xl font-extrabold text-primary">{s.v}</div>
              <div className="text-sm text-muted-foreground mt-1">{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-4">
        <div className="container max-w-6xl mx-auto">
          <motion.div className="text-center mb-16" {...fadeUp}>
            <h2 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight">
              Kenapa pilih ONum?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Dibangun untuk skala, dirancang untuk kecepatan dan privasi.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Zap,
                title: "Instan",
                desc: "Nomor diberikan dalam hitungan detik. Kode SMS masuk otomatis ke dashboard tanpa perlu refresh.",
              },
              {
                icon: Globe,
                title: "Jangkauan Global",
                desc: "Akses 200+ layanan dari 50+ negara. Dari WhatsApp lokal sampai layanan global seperti OpenAI.",
              },
              {
                icon: Code2,
                title: "API untuk Developer",
                desc: "REST API sederhana, dokumentasi lengkap, dan SDK siap pakai. Setiap akun gratis 1 API key.",
              },
              {
                icon: Lock,
                title: "Privasi Terjaga",
                desc: "Nomor sekali pakai, tidak terhubung ke identitas Anda. Cocok untuk testing dan menjaga akun pribadi.",
              },
              {
                icon: Shield,
                title: "Refund Otomatis",
                desc: "Saldo dikembalikan penuh jika SMS tidak masuk atau Anda membatalkan pesanan. Tanpa drama.",
              },
              {
                icon: Sparkles,
                title: "Dukungan 24/7",
                desc: "Tim support responsif via live chat dan email. Bantuan teknis gratis untuk semua pengguna.",
              },
            ].map((f) => (
              <motion.div key={f.title} {...fadeUp}>
                <Card className="h-full hover:shadow-lg hover:border-primary/30 transition-all">
                  <CardContent className="p-6">
                    <div className="h-11 w-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-5">
                      <f.icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-lg font-bold mb-2">{f.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="py-20 px-4 bg-muted/30 border-y">
        <div className="container max-w-6xl mx-auto">
          <motion.div className="text-center mb-12" {...fadeUp}>
            <h2 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight">
              Layanan Populer
            </h2>
            <p className="text-lg text-muted-foreground">
              Harga mulai dari Rp 4.500 per nomor.
            </p>
          </motion.div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {POPULAR_SERVICES.map((s) => (
              <motion.div
                key={s.name}
                {...fadeUp}
                className="bg-card border rounded-lg p-4 hover:border-primary/50 hover:shadow-md transition-all"
              >
                <div className="font-semibold text-sm">{s.name}</div>
                <div className="text-xs text-muted-foreground mt-1">
                  Mulai <span className="text-primary font-medium">Rp {s.price}</span>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-10">
            <Link href="/register">
              <Button variant="outline" size="lg">
                Lihat semua 200+ layanan
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-4">
        <div className="container max-w-5xl mx-auto text-center">
          <motion.h2 className="text-3xl md:text-4xl font-bold mb-16" {...fadeUp}>
            Cara Kerja
          </motion.h2>
          <div className="grid md:grid-cols-3 gap-12 relative">
            <div className="hidden md:block absolute top-12 left-[15%] right-[15%] h-0.5 bg-gradient-to-r from-transparent via-primary/30 to-transparent -z-10" />

            {[
              { n: "1", t: "Topup Saldo", d: "Isi saldo via QRIS, Bank Transfer, atau Crypto." },
              { n: "2", t: "Pilih Layanan", d: "Pilih aplikasi (WA, TG, Gmail, dll) & negara." },
              { n: "3", t: "Terima OTP", d: "Dapatkan nomor, tunggu SMS masuk, dan selesai." },
            ].map((s) => (
              <motion.div key={s.n} className="flex flex-col items-center" {...fadeUp}>
                <div className="w-20 h-20 rounded-full bg-background border-4 border-primary text-primary flex items-center justify-center text-2xl font-bold mb-5 shadow-xl shadow-primary/20">
                  {s.n}
                </div>
                <h3 className="text-xl font-bold mb-2">{s.t}</h3>
                <p className="text-muted-foreground text-sm">{s.d}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing teaser */}
      <section id="pricing" className="py-20 px-4 bg-muted/30 border-y">
        <div className="container max-w-4xl mx-auto text-center">
          <motion.h2 className="text-3xl md:text-4xl font-bold mb-4" {...fadeUp}>
            Bayar sesuai pakai. Tanpa biaya bulanan.
          </motion.h2>
          <motion.p className="text-lg text-muted-foreground mb-10" {...fadeUp}>
            Topup minimal Rp 10.000 dan gunakan sesuai kebutuhan. Saldo tidak hangus.
          </motion.p>

          <div className="grid md:grid-cols-3 gap-4 max-w-3xl mx-auto">
            {[
              { t: "Hemat", a: "Rp 50K", d: "Cocok untuk personal" },
              { t: "Reguler", a: "Rp 250K", d: "Untuk power user", featured: true },
              { t: "Bisnis", a: "Rp 1Jt+", d: "Volume tinggi & API" },
            ].map((p) => (
              <Card
                key={p.t}
                className={p.featured ? "border-primary shadow-lg shadow-primary/10" : ""}
              >
                <CardContent className="p-6 text-center">
                  <div className="text-sm text-muted-foreground mb-1">{p.t}</div>
                  <div className="text-3xl font-bold">{p.a}</div>
                  <div className="text-sm text-muted-foreground mt-2">{p.d}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 px-4">
        <div className="container max-w-3xl mx-auto">
          <motion.div className="text-center mb-12" {...fadeUp}>
            <h2 className="text-3xl md:text-4xl font-bold mb-3">Pertanyaan Umum</h2>
            <p className="text-muted-foreground">
              Belum menemukan jawaban? Hubungi kami via{" "}
              <Link href="/contact" className="text-primary hover:underline">
                halaman kontak
              </Link>
              .
            </p>
          </motion.div>

          <Accordion type="single" collapsible className="w-full">
            {FAQS.map((f, i) => (
              <AccordionItem key={i} value={`item-${i}`}>
                <AccordionTrigger className="text-left text-base font-semibold">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed">
                  {f.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="container max-w-4xl mx-auto">
          <div className="rounded-2xl bg-gradient-to-br from-primary to-emerald-600 text-primary-foreground p-10 md:p-16 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,white,transparent_50%)] opacity-20 pointer-events-none" />
            <h2 className="text-3xl md:text-4xl font-bold mb-4 relative">
              Siap mencoba ONum?
            </h2>
            <p className="text-base md:text-lg opacity-90 mb-8 max-w-xl mx-auto relative">
              Daftar gratis dalam 30 detik. Topup minimal Rp 10.000 dan langsung dapat nomor
              virtual pertama Anda.
            </p>
            <Link href="/register">
              <Button
                size="lg"
                variant="secondary"
                className="h-12 px-8 text-base relative bg-white text-primary hover:bg-white/90"
              >
                Daftar Sekarang — Gratis
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
