import { Web3Provider } from '@ethersproject/providers'
import { ChainId } from 'dxswap-sdk'
import { useEffect, useState } from 'react'
import { useActiveWeb3React } from './index'

type Lookup = (input: string, provider: Web3Provider) => Promise<string | null>

/**
 * Runs an ENS lookup while connected to mainnet, and only ever returns the result for the current input.
 * @param lookup function to run, must be a stable reference
 * @param input name or address to look up
 */
export default function useENSLookup(
  lookup: Lookup,
  input?: string | null
): { loading: boolean; result: string | null } {
  const { chainId, library } = useActiveWeb3React()
  const provider = chainId === ChainId.MAINNET ? library : undefined
  const [last, setLast] = useState<{ input: string; provider: Web3Provider; result: string | null } | undefined>()

  useEffect(() => {
    if (!provider || !input) return undefined
    let cancelled = false
    lookup(input, provider).then(result => {
      if (!cancelled) setLast({ input, provider, result })
    })
    return () => {
      cancelled = true
    }
  }, [lookup, input, provider])

  if (!provider || !input) return { loading: false, result: null }
  const current = last && last.input === input && last.provider === provider ? last : undefined
  return { loading: !current, result: current ? current.result : null }
}
