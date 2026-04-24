import { useState } from "react";
import {
  useUpdateProfile,
  useChangePassword,
  getGetMeQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Copy, KeyRound, User as UserIcon, Gift, Shield, Eye, EyeOff } from "lucide-react";
import { format } from "date-fns";

export default function DashboardProfile() {
  const qc = useQueryClient();
  const { user } = useAuth();
  const updateProfile = useUpdateProfile();
  const changePassword = useChangePassword();

  const [name, setName] = useState(user?.name ?? "");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showApi, setShowApi] = useState(false);

  if (!user) return null;

  const referralLink = `${window.location.origin}/register?ref=${user.referralCode}`;

  const copy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} disalin`);
  };

  const submitProfile = () => {
    if (!name.trim()) {
      toast.error("Nama tidak boleh kosong");
      return;
    }
    updateProfile.mutate(
      { data: { name } },
      {
        onSuccess: () => {
          toast.success("Profil tersimpan");
          qc.invalidateQueries({ queryKey: getGetMeQueryKey() });
        },
        onError: (e: any) =>
          toast.error(e?.response?.data?.message ?? "Gagal simpan profil"),
      },
    );
  };

  const submitPassword = () => {
    if (!oldPassword || !newPassword) {
      toast.error("Isi semua field password");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("Password baru minimal 6 karakter");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Konfirmasi password tidak cocok");
      return;
    }
    changePassword.mutate(
      { data: { oldPassword, newPassword } },
      {
        onSuccess: () => {
          toast.success("Password berhasil diubah");
          setOldPassword("");
          setNewPassword("");
          setConfirmPassword("");
        },
        onError: (e: any) =>
          toast.error(e?.response?.data?.message ?? "Gagal ganti password"),
      },
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Akun Saya</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Kelola profil, password, API key, dan kode referral Anda.
        </p>
      </div>

      {/* Profile Header */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row items-center gap-5">
            <Avatar className="h-20 w-20">
              <AvatarFallback className="bg-primary/20 text-primary text-2xl font-bold">
                {user.name?.charAt(0).toUpperCase() ?? "U"}
              </AvatarFallback>
            </Avatar>
            <div className="text-center sm:text-left">
              <div className="text-2xl font-bold">{user.name}</div>
              <div className="text-muted-foreground text-sm">{user.email}</div>
              <div className="flex flex-wrap gap-2 justify-center sm:justify-start mt-2">
                <Badge variant="outline" className="capitalize">
                  <Shield className="h-3 w-3 mr-1" />
                  {user.role}
                </Badge>
                <Badge variant="outline">
                  Bergabung {format(new Date(user.createdAt), "MMM yyyy")}
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="profile">
        <TabsList>
          <TabsTrigger value="profile">
            <UserIcon className="h-3.5 w-3.5 mr-1.5" />
            Profil
          </TabsTrigger>
          <TabsTrigger value="security">
            <KeyRound className="h-3.5 w-3.5 mr-1.5" />
            Keamanan
          </TabsTrigger>
          <TabsTrigger value="api">
            <Shield className="h-3.5 w-3.5 mr-1.5" />
            API Key
          </TabsTrigger>
          <TabsTrigger value="referral">
            <Gift className="h-3.5 w-3.5 mr-1.5" />
            Referral
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Informasi Profil</CardTitle>
              <CardDescription>Perbarui nama tampilan Anda.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 max-w-md">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" value={user.email} disabled />
                <p className="text-xs text-muted-foreground">Email tidak dapat diubah.</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">Nama</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <Button onClick={submitProfile} disabled={updateProfile.isPending}>
                {updateProfile.isPending ? "Menyimpan..." : "Simpan"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Ubah Password</CardTitle>
              <CardDescription>Gunakan password yang kuat dan unik.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 max-w-md">
              <div className="space-y-2">
                <Label htmlFor="op">Password Lama</Label>
                <Input
                  id="op"
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="np">Password Baru</Label>
                <Input
                  id="np"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cp">Konfirmasi Password Baru</Label>
                <Input
                  id="cp"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
              <Button onClick={submitPassword} disabled={changePassword.isPending}>
                {changePassword.isPending ? "Mengubah..." : "Ubah Password"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="api" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>API Key</CardTitle>
              <CardDescription>
                Gunakan kunci ini untuk mengakses ONum API secara terprogram. Jangan bagikan
                kepada siapa pun.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-2">
                <Input
                  type={showApi ? "text" : "password"}
                  value={user.apiKey}
                  readOnly
                  className="font-mono"
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setShowApi(!showApi)}
                >
                  {showApi ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </Button>
                <Button variant="outline" onClick={() => copy(user.apiKey, "API Key")}>
                  <Copy className="h-4 w-4 mr-2" />
                  Salin
                </Button>
              </div>
              <div className="rounded-lg border bg-muted/30 p-4 text-sm space-y-2">
                <p className="font-medium">Contoh Penggunaan</p>
                <pre className="text-xs overflow-x-auto p-3 rounded bg-card border">
                  {`curl -H "X-API-Key: ${user.apiKey.slice(0, 8)}..." \\
  ${window.location.origin}/api/orders`}
                </pre>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="referral" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Program Referral</CardTitle>
              <CardDescription>
                Ajak teman daftar dan dapatkan bonus saldo setiap transaksi pertama mereka.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground">Kode Referral</Label>
                  <div className="flex gap-2 mt-1">
                    <Input value={user.referralCode} readOnly className="font-mono uppercase" />
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => copy(user.referralCode, "Kode Referral")}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Link Referral</Label>
                  <div className="flex gap-2 mt-1">
                    <Input value={referralLink} readOnly />
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => copy(referralLink, "Link Referral")}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
              <div className="rounded-lg p-4 bg-primary/5 border border-primary/20">
                <p className="text-sm font-medium text-primary">Cara Kerja</p>
                <ul className="text-sm text-muted-foreground mt-2 space-y-1 list-disc list-inside">
                  <li>Bagikan link Anda ke teman atau followers.</li>
                  <li>Mereka daftar via link tersebut.</li>
                  <li>Setiap topup pertama mereka, Anda mendapat bonus 5%.</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
