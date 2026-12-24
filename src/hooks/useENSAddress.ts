import { resolveENSAddress } from '../utils/ens'
import useDebounce from './useDebounce'
import useENSLookup from './useENSLookup'

/**
 * Does a lookup for an ENS name to find its address.
 */
export default function useENSAddress(ensName?: string | null): { loading: boolean; address: string | null } {
  const debouncedName = useDebounce(ensName, 200)
  const { loading, result } = useENSLookup(resolveENSAddress, debouncedName)

  const changed = debouncedName !== ensName
  return {
    address: changed ? null : result,
    loading: changed || loading
  }
}
