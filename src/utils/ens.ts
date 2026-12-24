import { Contract } from '@ethersproject/contracts'
import { Web3Provider } from '@ethersproject/providers'
import { dnsEncode, Interface, namehash } from 'ethers/lib/utils'
import isZero from './isZero'

// entry point for all ENS lookups on mainnet, see https://docs.ens.domains/resolvers/universal
const UNIVERSAL_RESOLVER_ADDRESS = '0xeEeEEEeE14D718C2B47D9923Deab1335E144EeEe'
const UNIVERSAL_RESOLVER_ABI = [
  'function resolve(bytes name, bytes data) view returns (bytes result, address resolver)',
  'function reverse(bytes lookupAddress, uint256 coinType) view returns (string primary, address resolver, address reverseResolver)'
]
const RESOLVER_INTERFACE = new Interface([
  'function addr(bytes32 node) view returns (address)',
  'function contenthash(bytes32 node) view returns (bytes)'
])
const ETH_COIN_TYPE = 60

// some names are resolved offchain or on another chain, which requires CCIP Read
const OVERRIDES = { ccipReadEnabled: true }

function universalResolver(provider: Web3Provider): Contract {
  return new Contract(UNIVERSAL_RESOLVER_ADDRESS, UNIVERSAL_RESOLVER_ABI, provider)
}

async function resolveRecord(record: 'addr' | 'contenthash', name: string, provider: Web3Provider) {
  if (!name.includes('.')) return null
  try {
    const data = RESOLVER_INTERFACE.encodeFunctionData(record, [namehash(name)])
    const { result } = await universalResolver(provider).resolve(dnsEncode(name), data, OVERRIDES)
    const [value] = RESOLVER_INTERFACE.decodeFunctionResult(record, result)
    return isZero(value) ? null : value
  } catch (error) {
    // the name is invalid, or it has no resolver or no such record
    return null
  }
}

/**
 * Resolves an ENS name to its address, or null if there is none
 */
export function resolveENSAddress(name: string, provider: Web3Provider): Promise<string | null> {
  return resolveRecord('addr', name, provider)
}

/**
 * Resolves an ENS name to its raw contenthash, or null if there is none
 */
export function resolveENSContentHash(name: string, provider: Web3Provider): Promise<string | null> {
  return resolveRecord('contenthash', name, provider)
}

/**
 * Resolves an address to its primary ENS name, or null if there is none or it does not resolve back to the address
 */
export async function resolveENSName(address: string, provider: Web3Provider): Promise<string | null> {
  try {
    const { primary } = await universalResolver(provider).reverse(address, ETH_COIN_TYPE, OVERRIDES)
    return primary || null
  } catch (error) {
    return null
  }
}
