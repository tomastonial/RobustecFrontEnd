import jwtDecode from 'jwt-decode'

export function getUserFromToken() {
    const token = localStorage.getItem('token')
    if (!token) return null

    try {
        const decoded = jwtDecode(token)
        return decoded // exemplo: { sub: '1', email: '...', role: 'ADMIN' }
    } catch {
        return null
    }
}
