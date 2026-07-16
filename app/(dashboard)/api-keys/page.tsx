"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Key, Plus, Copy, Trash2, Check } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useApiKeys, useCreateApiKey, useDeleteApiKey } from "@/lib/hooks"

function maskKey(key: string) {
  const parts = key.split("_")
  if (parts.length < 2) return key
  return `${parts[0]}_${"*".repeat(20)}${parts[1].slice(-4)}`
}

export default function ApiKeysPage() {
  const { data: keys = [], isLoading: loading } = useApiKeys()
  const createMutation = useCreateApiKey()
  const deleteMutation = useDeleteApiKey()
  const [createOpen, setCreateOpen] = useState(false)
  const [newKeyName, setNewKeyName] = useState("")
  const [createdKey, setCreatedKey] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const createKey = async () => {
    if (!newKeyName.trim()) { toast.error("Enter a name for this key"); return }
    try {
      const data = await createMutation.mutateAsync(newKeyName)
      setCreatedKey(data.key)
      setNewKeyName("")
    } catch (err) { toast.error(err instanceof Error ? err.message : "Failed to create key") }
  }

  const deleteKey = async (id: string) => {
    if (!confirm("Delete this API key? This cannot be undone.")) return
    try {
      await deleteMutation.mutateAsync(id)
      toast.success("Key deleted")
    } catch { toast.error("Failed to delete key") }
  }

  const copyKey = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
    toast.success("Copied to clipboard")
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl">API Keys</h1>
          <p className="text-muted-foreground text-sm">Manage keys for API access</p>
        </div>
        <Button className="gap-2" onClick={() => { setCreateOpen(true); setCreatedKey(null) }}>
          <Plus className="h-4 w-4" />Create New Key
        </Button>
      </div>

      {loading ? (
        <div className="space-y-3">{[1,2,3].map((i) => <div key={i} className="glass rounded-xl h-16 shimmer" />)}</div>
      ) : keys.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4"><Key className="h-7 w-7 text-muted-foreground" /></div>
          <h3 className="font-display font-semibold text-lg mb-2">No API keys yet</h3>
          <p className="text-muted-foreground text-sm mb-6">Create your first key to start using the Resonix API.</p>
          <Button onClick={() => setCreateOpen(true)} className="gap-2"><Plus className="h-4 w-4" />Create API Key</Button>
        </div>
      ) : (
        <div className="space-y-3">
          {keys.map((key, i) => (
            <motion.div key={key.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="glass rounded-xl px-5 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                  <Key className="h-4 w-4 text-primary" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-medium text-sm">{key.name}</span>
                    <Badge variant={key.isActive ? "success" : "secondary"} className="text-xs py-0 px-1.5">{key.isActive ? "Active" : "Disabled"}</Badge>
                  </div>
                  <span className="text-xs font-mono text-muted-foreground">{maskKey(key.key)}</span>
                </div>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <div className="text-right hidden sm:block">
                  <p className="text-xs text-muted-foreground">{(key.requestCount ?? 0).toLocaleString()} requests</p>
                  <p className="text-xs text-muted-foreground">{key.lastUsedAt ? `Last used ${new Date(key.lastUsedAt).toLocaleDateString()}` : "Never used"}</p>
                </div>
                <button onClick={() => copyKey(key.key, key.id)} aria-label="Copy API key" className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                  {copiedId === key.id ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                </button>
                <button onClick={() => deleteKey(key.id)} aria-label="Delete API key" className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <Dialog open={createOpen} onOpenChange={(o) => { setCreateOpen(o); if (!o) setCreatedKey(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create API Key</DialogTitle>
            <DialogDescription>Give your key a name to identify it later.</DialogDescription>
          </DialogHeader>
          {!createdKey ? (
            <div className="space-y-4 mt-2">
              <div className="space-y-1.5">
                <Label>Key Name</Label>
                <Input placeholder="My App, Production, etc." value={newKeyName} onChange={(e) => setNewKeyName(e.target.value)} />
              </div>
              <Button className="w-full" loading={createMutation.isPending} onClick={createKey}>Create Key</Button>
            </div>
          ) : (
            <div className="space-y-4 mt-2">
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <p className="text-xs text-emerald-400 font-medium mb-2">Store this key securely &mdash; it won&apos;t be shown again.</p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-xs font-mono text-foreground break-all">{createdKey}</code>
                  <button onClick={() => copyKey(createdKey, "new")} className="p-1 text-muted-foreground hover:text-foreground shrink-0">
                    {copiedId === "new" ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>
              <Button variant="outline" className="w-full" onClick={() => setCreateOpen(false)}>Done</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
