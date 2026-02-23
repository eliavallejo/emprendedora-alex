import { useState, useEffect } from 'react'

interface LinkValidatorProps {
  readonly url: string
  readonly children: (isValid: boolean | null) => React.ReactNode
}

export default function LinkValidator({ url, children }: LinkValidatorProps) {
  const [isValid, setIsValid] = useState<boolean | null>(null)

  useEffect(() => {
    const checkLink = async () => {
      try {
        const response = await fetch(url, { method: 'HEAD' })
        setIsValid(response.ok)
      } catch {
        setIsValid(false)
      }
    }
    
    checkLink()
  }, [url])

  return <>{children(isValid)}</>
}
