import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Sparkles, Zap, Shield, Globe } from "lucide-react";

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
        <div className="container max-w-5xl mx-auto text-center relative z-10">
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 text-balance">
            Beli Nomor Virtual OTP <br className="hidden md:block" />
            <span className="text-primary">Cepat, Murah, Otomatis.</span>
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground mb-10 max-w-3xl mx-auto leading-relaxed">
            Infrastruktur premium untuk menerima SMS &amp; kode OTP dari ratusan layanan global. Cocok untuk developer, marketer, dan power user yang menjaga privasi.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/register">
              <Button size="lg" className="h-14 px-8 text-lg w-full sm:w-auto shadow-lg shadow-primary/25">
                Mulai Sekarang
              </Button>
            </Link>
            <Link href="/#pricing">
              <Button size="lg" variant="outline" className="h-14 px-8 text-lg w-full sm:w-auto">
                Lihat Harga
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 bg-muted/30 px-4">
        <div className="container max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight">Kenapa pilih ONum?</h2>
            <p className="text-lg text-muted-foreground">Dibangun untuk skala, dirancang untuk kecepatan.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-card p-8 rounded-2xl border shadow-sm flex flex-col items-start text-left">
              <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-6">
                <Zap className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Instan</h3>
              <p className="text-muted-foreground leading-relaxed">Nomor diberikan dalam hitungan detik. Kode SMS masuk otomatis. Tidak perlu menunggu lama.</p>
            </div>
            <div className="bg-card p-8 rounded-2xl border shadow-sm flex flex-col items-start text-left">
              <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-6">
                <Globe className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Jangkauan Global</h3>
              <p className="text-muted-foreground leading-relaxed">Akses nomor dari ratusan negara dan layanan populer di seluruh dunia.</p>
            </div>
            <div className="bg-card p-8 rounded-2xl border shadow-sm flex flex-col items-start text-left">
              <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-6">
                <Shield className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">API untuk Developer</h3>
              <p className="text-muted-foreground leading-relaxed">Integrasikan langsung ke workflow Anda dengan REST API yang sederhana dan stabil.</p>
            </div>
          </div>
        </div>
      </section>
      
      {/* How it works */}
      <section className="py-20 px-4">
        <div className="container max-w-5xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-16">Cara Kerja</h2>
          <div className="grid md:grid-cols-3 gap-12 relative">
            <div className="hidden md:block absolute top-12 left-[15%] right-[15%] h-0.5 bg-border -z-10" />
            
            <div className="flex flex-col items-center">
              <div className="w-24 h-24 rounded-full bg-background border-4 border-primary text-primary flex items-center justify-center text-3xl font-bold mb-6 shadow-xl">1</div>
              <h3 className="text-xl font-bold mb-2">Deposit</h3>
              <p className="text-muted-foreground">Isi saldo via QRIS, Bank Transfer, atau Crypto.</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-24 h-24 rounded-full bg-background border-4 border-primary text-primary flex items-center justify-center text-3xl font-bold mb-6 shadow-xl">2</div>
              <h3 className="text-xl font-bold mb-2">Pilih Layanan</h3>
              <p className="text-muted-foreground">Pilih aplikasi (WA, TG, dll) & negara yang diinginkan.</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-24 h-24 rounded-full bg-background border-4 border-primary text-primary flex items-center justify-center text-3xl font-bold mb-6 shadow-xl">3</div>
              <h3 className="text-xl font-bold mb-2">Terima OTP</h3>
              <p className="text-muted-foreground">Dapatkan nomor, tunggu SMS masuk, dan selesai!</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
