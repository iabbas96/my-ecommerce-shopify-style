import useSWR from 'swr'

const fetcher = (url: string) =>
  fetch(url).then(r => r.json())

export function useProducts(category?: string, search?: string) {
  const params = new URLSearchParams()
  if (category && category !== 'All') params.set('category', category)
  if (search) params.set('search', search)

  const query = params.toString()
  const url = `/api/products${query ? `?${query}` : ''}`

  const { data, error, isLoading, mutate } = useSWR(url, fetcher, {
    revalidateOnFocus: true,
    revalidateOnReconnect: true,
    refreshInterval: 10000, 
    dedupingInterval: 2000,
    onError: (err) => console.error('Products fetch error:', err),
  })

  return {
    products: Array.isArray(data) ? data : [],
    isLoading,
    error,
    mutate,
  }
}

export function useProduct(id: string) {
  const { data, error, isLoading, mutate } = useSWR(
    id ? `/api/products/${id}` : null,
    fetcher,
    { revalidateOnFocus: false }
  )
  return { product: data || null, isLoading, error, mutate }
}

export function useOrders() {
  const { data, error, isLoading, mutate } = useSWR('/api/orders', fetcher, {
    revalidateOnFocus: true,
    refreshInterval: 10000,
    dedupingInterval: 2000,
  })
  return {
    orders: Array.isArray(data) ? data : [],
    isLoading,
    error,
    mutate,
  }
}

export function useInventory() {
  const { data, error, isLoading, mutate } = useSWR('/api/inventory', fetcher, {
    revalidateOnFocus: true,
    refreshInterval: 10000,
    dedupingInterval: 2000,
  })
  return { inventory: data || null, isLoading, error, mutate }
}

export function useAnalytics() {
  const { data, error, isLoading } = useSWR('/api/analytics', fetcher, {
    revalidateOnFocus: true,
    refreshInterval: 60000,
  })
  return { analytics: data || null, isLoading, error }
}