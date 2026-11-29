import Listing from '@/types/Listing'
const getRateDisplay = (listing: Listing): string => {
  const {
    nightlyRate,
    weeklyRate,
    monthlyRate
  } = listing
  if (monthlyRate) {
    return `${monthlyRate.toLocaleString()}/month`
  } else if (weeklyRate) {
    return `${weeklyRate.toLocaleString()}/week`
  } else if (nightlyRate) {
    return `${nightlyRate.toLocaleString()}/night`
  } else {
    return 'Rates available by inquiry.'
  }
}
export default getRateDisplay