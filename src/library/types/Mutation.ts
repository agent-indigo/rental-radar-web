import IDs from '@/types/IDs'
export default interface ListingPatch extends IDs {
  body?: FormData | object
}