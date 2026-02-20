"use client"

import * as React from "react"
import Image from "next/image"
import { Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useRouter } from "next/navigation"
import { login } from "@/lib/api"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(false)
  const [error, setError] = React.useState("")

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")
    try {
      const res = await login(email, password)
      if (res.success) {
        router.push("/")
      } else {
        setError(res.message || "Invalid credentials")
        setIsLoading(false)
      }
    } catch {
      setError("Unable to connect to server. Check that the backend is running.")
      setIsLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden font-sans">
      {/* Background with Gradient Overlay */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/login-bg.png"
          alt="Hospital Background"
          fill
          className="object-cover"
          priority
        />
        {/* Cinematic Overlay - Blue/Teal to Lime Green Gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-teal-500/40 via-blue-500/30 to-lime-500/40 mix-blend-multiply" />
        <div className="absolute inset-0 bg-black/10" />
      </div>

      {/* Glossy Glassmorphism Card */}
      <div className="relative z-10 w-full max-w-[480px] p-1 bg-white/10 backdrop-blur-xl rounded-[32px] border border-white/20 shadow-2xl mx-4">
        <div className="bg-white/10 backdrop-blur-2xl rounded-[28px] p-8 md:p-12 space-y-10 border border-white/5">
          {/* Logo Section */}
          <div className="flex flex-col items-center space-y-4">
             <div className="relative w-40 h-24">
                <Image 
                  src="/images/login-logo.png" 
                  alt="Premier Care Hospital Logo" 
                  fill 
                  className="object-contain" 
                />
             </div>
             <h1 className="text-2xl font-black text-white tracking-tight mt-6 text-center leading-tight">Welcome to the <br /> Care Coordinator Staff Portal</h1>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-6">
             {error && (
               <div className="p-4 bg-red-500/20 border border-red-500/50 rounded-xl text-red-200 text-[13px] font-bold text-center">
                 {error}
               </div>
             )}
             
             <div className="space-y-2">
                <Label className="text-[11px] font-black text-white/70 uppercase tracking-widest pl-1">Email</Label>
                <div className="relative">
                   <Input 
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="care-coordinator@premiercare.com" 
                      className="h-14 bg-white/10 border-white/10 rounded-xl text-white placeholder:text-white/40 focus:bg-white/20 transition-all font-medium px-5"
                   />
                </div>
             </div>

             <div className="space-y-2">
                <Label className="text-[11px] font-black text-white/70 uppercase tracking-widest pl-1">Password</Label>
                <div className="relative">
                   <Input 
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••" 
                      className="h-14 bg-white/10 border-white/10 rounded-xl text-white placeholder:text-white/40 focus:bg-white/20 transition-all font-medium px-5"
                   />
                   <button 
                     type="button"
                     onClick={() => setShowPassword(!showPassword)}
                     className="absolute right-5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors"
                   >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                   </button>
                </div>
             </div>

             <Button 
               type="submit"
               disabled={isLoading}
               className="w-full h-14 bg-[#22C55E] hover:bg-[#16A34A] text-white font-black rounded-xl text-[16px] shadow-xl shadow-green-500/20 gap-3 transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:hover:scale-100"
             >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>Login <ArrowRight className="w-5 h-5" /></>
                )}
             </Button>
          </form>
        </div>
      </div>

      {/* Subtle Lens Flare Elements */}
      <div className="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] bg-white/10 blur-[120px] rounded-full z-0" />
      <div className="absolute top-[20%] right-[10%] w-[100px] h-[100px] bg-lime-400/20 blur-[60px] rounded-full z-0 animate-pulse" />
    </div>
  )
}
