import { useEffect, useRef, useState } from "react"
import { Camera, LoaderCircle, ScanLine } from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

type DetectedBarcode = { rawValue?: string }
type BarcodeDetectorLike = {
  detect: (source: HTMLVideoElement) => Promise<DetectedBarcode[]>
}
type BarcodeDetectorConstructor = new (options?: {
  formats?: string[]
}) => BarcodeDetectorLike

type CameraScannerDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onDetected: (code: string) => void | Promise<void>
  title?: string
  description?: string
}

const detectorFormats = [
  "data_matrix",
  "qr_code",
  "code_128",
  "code_39",
  "ean_13",
  "ean_8",
  "upc_a",
  "upc_e",
  "itf",
]

export function CameraScannerDialog({
  open,
  onOpenChange,
  onDetected,
  title = "Escanear producto",
  description = "Apunta la cámara al código del producto.",
}: CameraScannerDialogProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const timerRef = useRef<number | null>(null)
  const detectingRef = useRef(false)
  const onDetectedRef = useRef(onDetected)
  const [isStarting, setIsStarting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    onDetectedRef.current = onDetected
  }, [onDetected])

  useEffect(() => {
    if (!open) return

    let active = true
    setError(null)
    setIsStarting(true)

    const stopCamera = () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
        timerRef.current = null
      }
      streamRef.current?.getTracks().forEach((track) => track.stop())
      streamRef.current = null
      detectingRef.current = false
      if (videoRef.current) videoRef.current.srcObject = null
    }

    const startCamera = async () => {
      const Detector = (window as Window & {
        BarcodeDetector?: BarcodeDetectorConstructor
      }).BarcodeDetector

      if (!Detector) {
        setError(
          "Este navegador no permite escanear códigos con la cámara. Puedes utilizar el escáner físico."
        )
        setIsStarting(false)
        return
      }

      if (!navigator.mediaDevices?.getUserMedia) {
        setError("La cámara no está disponible en este dispositivo.")
        setIsStarting(false)
        return
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: "environment" } },
        })

        if (!active || !videoRef.current) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }

        streamRef.current = stream
        videoRef.current.srcObject = stream
        await videoRef.current.play()
        setIsStarting(false)

        const detector = new Detector({ formats: detectorFormats })

        const detect = async () => {
          if (!active || !videoRef.current || detectingRef.current) return

          detectingRef.current = true
          try {
            const results = await detector.detect(videoRef.current)
            const code = results.find((result) => result.rawValue?.trim())
              ?.rawValue

            if (code && active) {
              active = false
              stopCamera()
              await onDetectedRef.current(code.trim())
              onOpenChange(false)
              return
            }
          } catch {
            // Algunos navegadores lanzan un error mientras el vídeo aún no tiene un frame válido.
          } finally {
            detectingRef.current = false
          }

          if (active) timerRef.current = window.setTimeout(detect, 250)
        }

        void detect()
      } catch (cameraError) {
        setIsStarting(false)
        setError(
          cameraError instanceof DOMException && cameraError.name === "NotAllowedError"
            ? "No has concedido permiso para utilizar la cámara."
            : "No se pudo iniciar la cámara. Comprueba los permisos del navegador."
        )
      }
    }

    void startCamera()

    return () => {
      active = false
      stopCamera()
    }
  }, [open, onOpenChange])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg overflow-hidden p-0">
        <DialogHeader className="px-5 pt-5">
          <DialogTitle className="flex items-center gap-2">
            <Camera className="size-5" />
            {title}
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="relative mx-5 overflow-hidden rounded-xl bg-black">
          <video
            ref={videoRef}
            className="aspect-video w-full object-cover"
            muted
            playsInline
            aria-label="Vista previa de la cámara"
          />
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="size-[min(70vw,18rem)] rounded-2xl border-2 border-white/90 shadow-[0_0_0_999px_rgba(0,0,0,0.28)]" />
          </div>
          {isStarting ? (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-sm text-white">
              <LoaderCircle className="mr-2 size-4 animate-spin" /> Activando cámara...
            </div>
          ) : null}
        </div>

        {error ? (
          <Alert variant="destructive" className="mx-5">
            <ScanLine />
            <AlertTitle>No se pudo escanear</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : (
          <p className="px-5 pb-5 text-center text-xs text-muted-foreground">
            Mantén el código dentro del marco hasta que se detecte automáticamente.
          </p>
        )}
      </DialogContent>
    </Dialog>
  )
}
