import { resolveENSName } from '../utils/ens'
import { isAddress } from '../utils'
import useDebounce from './useDebounce'
import useENSLookup from './useENSLookup'

/**
 * Does a reverse lookup for an address to find its ENS name.
 * Note this is not the same as looking up an ENS name to find an address.
 */
export default function useENSName(address?: string): { ENSName: string | null; loading: boolean } {
  const debouncedAddress = useDebounce(address, 200)
  const { loading, result } = useENSLookup(resolveENSName, isAddress(debouncedAddress) || undefined)

  const changed = debouncedAddress !== address
  return {
    ENSName: changed ? null : result,
    loading: changed || loading
  }
}
