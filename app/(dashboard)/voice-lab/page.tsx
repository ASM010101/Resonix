import { Badge } from "@/components/ui/badge"
import { FlaskConical, Database, Cpu, Sparkles } from "lucide-react"

export default function VoiceLabPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary/20 to-secondary/10 border border-primary/20 flex items-center justify-center mb-6">
        <FlaskConical className="h-9 w-9 text-primary" />
      </div>
      <Badge variant="secondary" className="mb-4">Coming Soon</Badge>
      <h1 className="font-display font-bold text-3xl mb-3">Voice Laboratory</h1>
      <p className="text-muted-foreground text-lg max-w-md mb-8">
        Upload your own voice datasets, fine-tune custom voice models, and create ultra-realistic voices trained on your data.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl w-full">
        <div className="glass rounded-2xl p-5 text-left">
          <Database className="h-5 w-5 text-primary mb-3" />
          <h3 className="text-sm font-semibold mb-1">Dataset Upload</h3>
          <p className="text-xs text-muted-foreground">Upload hours of audio recordings to train a voice that sounds exactly like you.</p>
        </div>
        <div className="glass rounded-2xl p-5 text-left">
          <Cpu className="h-5 w-5 text-primary mb-3" />
          <h3 className="text-sm font-semibold mb-1">Model Fine-tuning</h3>
          <p className="text-xs text-muted-foreground">Train custom TTS models on your dataset for maximum realism and accuracy.</p>
        </div>
        <div className="glass rounded-2xl p-5 text-left">
          <Sparkles className="h-5 w-5 text-primary mb-3" />
          <h3 className="text-sm font-semibold mb-1">Pro Quality</h3>
          <p className="text-xs text-muted-foreground">Professional-grade voice models that capture nuance, emotion, and speaking style.</p>
        </div>
      </div>

      <p className="text-xs text-muted-foreground mt-8">
        Want instant voice cloning now? Use the <a href="/playground" className="text-primary hover:underline font-medium">Playground</a> Clone tab.
      </p>
    </div>
  )
}
