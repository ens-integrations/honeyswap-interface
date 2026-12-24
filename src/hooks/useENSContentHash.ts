import { resolveENSContentHash } from '../utils/ens'
import useENSLookup from './useENSLookup'

/**
 * Does a lookup for an ENS name to find its contenthash.
 */
export default function useENSContentHash(ensName?: string | null): { loading: boolean; contenthash: string | null } {
  const { loading, result } = useENSLookup(resolveENSContentHash, ensName)
  return { contenthash: result, loading }
}
