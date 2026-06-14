import { useEffect, useRef } from 'react'
import QRCode from 'qrcode'

export default function QRCodeView({ value, size = 180 }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, value, {
        width: size,
        margin: 1,
        color: { dark: '#2d2620', light: '#FFFFFF' },
      })
    }
  }, [value, size])

  return <canvas ref={canvasRef} style={{ borderRadius: 8 }} />
}
