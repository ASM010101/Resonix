"use client"

import dynamic from "next/dynamic"
import { Component, type ReactNode } from "react"

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  constructor(props: { children: ReactNode }) {
    super(props)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <h3 className="font-semibold text-lg mb-2">Something went wrong</h3>
          <p className="text-muted-foreground text-sm mb-4">Failed to load usage data.</p>
          <button onClick={() => this.setState({ hasError: false })} className="text-primary underline text-sm">Try again</button>
        </div>
      )
    }
    return this.props.children
  }
}

const UsageContent = dynamic(
  () => import("@/components/dashboard/usage-content").then(m => m.UsageContent),
  {
    loading: () => (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-muted rounded-lg" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="h-28 bg-muted rounded-2xl" />)}
        </div>
        <div className="h-64 bg-muted rounded-2xl" />
      </div>
    ),
    ssr: false,
  }
)

export default function UsagePage() {
  return (
    <ErrorBoundary>
      <UsageContent />
    </ErrorBoundary>
  )
}
