"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Download, Smartphone, Monitor, Share, MoreVertical } from "lucide-react"

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>
}

type Platform = "ios" | "android" | "desktop" | "unknown"

export function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [isInstalled, setIsInstalled] = useState(false)
  const [showInstructions, setShowInstructions] = useState(false)
  const [platform, setPlatform] = useState<Platform>("unknown")
  const [isStandalone, setIsStandalone] = useState(false)
  const [canShowInstall, setCanShowInstall] = useState(false)

  useEffect(() => {
    // Check if already installed (standalone mode)
    const checkStandalone = () => {
      const standalone = window.matchMedia("(display-mode: standalone)").matches ||
        (window.navigator as Navigator & { standalone?: boolean }).standalone === true ||
        document.referrer.includes("android-app://")
      setIsStandalone(standalone)
      setIsInstalled(standalone)
    }
    
    checkStandalone()

    // Detect platform
    const detectPlatform = (): Platform => {
      const userAgent = window.navigator.userAgent.toLowerCase()
      
      // Check iOS
      const isIOSDevice = /iphone|ipad|ipod/.test(userAgent)
      if (isIOSDevice) {
        return "ios"
      }
      
      // Check Android
      const isAndroid = /android/.test(userAgent)
      if (isAndroid) {
        return "android"
      }
      
      // Check desktop
      const isDesktop = /windows|macintosh|linux/.test(userAgent) && !/mobile/.test(userAgent)
      if (isDesktop) {
        return "desktop"
      }
      
      return "unknown"
    }
    
    const detectedPlatform = detectPlatform()
    setPlatform(detectedPlatform)
    
    // On Android/desktop Chrome, we expect beforeinstallprompt
    // On iOS Safari, we always show manual instructions
    // Set initial canShowInstall for iOS immediately
    if (detectedPlatform === "ios") {
      setCanShowInstall(true)
    }

    // Listen for the beforeinstallprompt event (Chrome, Edge, Samsung Internet, etc.)
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
      setCanShowInstall(true)
    }

    // Listen for app installed event
    const handleAppInstalled = () => {
      setDeferredPrompt(null)
      setIsInstalled(true)
      setCanShowInstall(false)
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt)
    window.addEventListener("appinstalled", handleAppInstalled)

    // For Android, if beforeinstallprompt doesn't fire within 3 seconds,
    // still show the install button with manual instructions
    let androidFallbackTimeout: NodeJS.Timeout | null = null
    if (detectedPlatform === "android") {
      androidFallbackTimeout = setTimeout(() => {
        if (!deferredPrompt) {
          setCanShowInstall(true)
        }
      }, 3000)
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt)
      window.removeEventListener("appinstalled", handleAppInstalled)
      if (androidFallbackTimeout) {
        clearTimeout(androidFallbackTimeout)
      }
    }
  }, [deferredPrompt])

  const handleInstallClick = async () => {
    // If we have the native prompt available, use it
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt()
        const { outcome } = await deferredPrompt.userChoice
        
        if (outcome === "accepted") {
          setDeferredPrompt(null)
          setIsInstalled(true)
        }
      } catch {
        // If prompt fails, show manual instructions
        setShowInstructions(true)
      }
      return
    }

    // Otherwise show manual instructions for the platform
    setShowInstructions(true)
  }

  // Don't show if already installed
  if (isInstalled || isStandalone) {
    return null
  }

  // Show install button when we can install
  if (!canShowInstall) {
    return null
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="relative">
            <Download className="size-4" />
            <span className="sr-only">Install App</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          <div className="p-3">
            <h4 className="font-medium mb-1">Install ClaimFlow</h4>
            <p className="text-xs text-muted-foreground mb-3">
              Install this app on your device for quick access and offline use.
            </p>
            <Button onClick={handleInstallClick} className="w-full" size="sm">
              {deferredPrompt ? (
                <>
                  <Download className="mr-2 size-4" />
                  Install Now
                </>
              ) : platform === "ios" ? (
                <>
                  <Share className="mr-2 size-4" />
                  How to Install
                </>
              ) : (
                <>
                  <Download className="mr-2 size-4" />
                  Install Now
                </>
              )}
            </Button>
          </div>
          <div className="border-t px-3 py-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Smartphone className="size-3" />
              <span>
                {platform === "android" ? "Add to Home Screen" : 
                 platform === "ios" ? "Add to Home Screen" : 
                 "Works on mobile & desktop"}
              </span>
            </div>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Installation Instructions Dialog */}
      <Dialog open={showInstructions} onOpenChange={setShowInstructions}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              Install ClaimFlow on {platform === "ios" ? "iOS" : platform === "android" ? "Android" : "your device"}
            </DialogTitle>
            <DialogDescription>
              Follow these steps to add ClaimFlow to your home screen:
            </DialogDescription>
          </DialogHeader>
          
          {/* iOS Instructions */}
          {platform === "ios" && (
            <div className="space-y-4 py-4">
              <div className="flex items-start gap-3">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
                  1
                </div>
                <div>
                  <p className="font-medium">Tap the Share button</p>
                  <p className="text-sm text-muted-foreground">
                    Look for the share icon <Share className="inline size-4" /> at the bottom of Safari.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
                  2
                </div>
                <div>
                  <p className="font-medium">Scroll down and tap &quot;Add to Home Screen&quot;</p>
                  <p className="text-sm text-muted-foreground">
                    You may need to scroll down in the share menu to find this option.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
                  3
                </div>
                <div>
                  <p className="font-medium">Tap &quot;Add&quot;</p>
                  <p className="text-sm text-muted-foreground">
                    The app will be added to your home screen for quick access.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Android Instructions */}
          {platform === "android" && (
            <div className="space-y-4 py-4">
              <div className="flex items-start gap-3">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
                  1
                </div>
                <div>
                  <p className="font-medium">Tap the menu button</p>
                  <p className="text-sm text-muted-foreground">
                    Look for the three dots <MoreVertical className="inline size-4" /> in the top right corner of Chrome.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
                  2
                </div>
                <div>
                  <p className="font-medium">Tap &quot;Add to Home screen&quot; or &quot;Install app&quot;</p>
                  <p className="text-sm text-muted-foreground">
                    Look for this option in the menu. Some browsers may show &quot;Install app&quot; instead.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
                  3
                </div>
                <div>
                  <p className="font-medium">Tap &quot;Add&quot; or &quot;Install&quot;</p>
                  <p className="text-sm text-muted-foreground">
                    Confirm the installation. The app will appear on your home screen.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Desktop Instructions */}
          {(platform === "desktop" || platform === "unknown") && (
            <div className="space-y-4 py-4">
              <div className="flex items-start gap-3">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
                  1
                </div>
                <div>
                  <p className="font-medium">Look for the install icon</p>
                  <p className="text-sm text-muted-foreground">
                    In Chrome or Edge, look for <Download className="inline size-4" /> in the address bar or the menu.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
                  2
                </div>
                <div>
                  <p className="font-medium">Click &quot;Install&quot;</p>
                  <p className="text-sm text-muted-foreground">
                    A prompt will appear asking you to confirm the installation.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 rounded-lg bg-muted p-3">
            <Monitor className="size-4 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              Once installed, ClaimFlow will work like a native app with offline support.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
