// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { PlaylistForm } from '@/components/landing/PlaylistForm'

const ID = '37i9dQZF1DXcBWIGoYBM5M'

function renderForm() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<PlaylistForm />} />
        <Route path="/playlist/:playlistId" element={<p>Playlist route</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

afterEach(cleanup)

describe('PlaylistForm', () => {
  it('rejects a non-Spotify URL and clears the error while typing', async () => {
    renderForm()
    const input = screen.getByRole('textbox', {
      name: 'Spotify playlist URL',
    }) as HTMLInputElement

    fireEvent.change(input, { target: { value: `https://example.com/playlist/${ID}` } })
    fireEvent.click(screen.getByRole('button', { name: /start experience/i }))

    const alert = screen.getByRole('alert')
    expect(alert.textContent).toContain('Only Spotify playlist links are accepted')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(screen.queryByText('Playlist route')).toBeNull()

    fireEvent.change(input, {
      target: { value: `https://open.spotify.com/playlist/${ID}` },
    })
    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull())
    expect(input.getAttribute('aria-invalid')).toBeNull()
  })

  it('rejects a blank URL', () => {
    renderForm()
    fireEvent.click(screen.getByRole('button', { name: /start experience/i }))
    expect(screen.getByRole('alert').textContent).toContain('Paste a Spotify playlist link')
  })

  it('shows a loading state and navigates for a valid playlist URL', async () => {
    renderForm()
    const input = screen.getByRole('textbox', {
      name: 'Spotify playlist URL',
    }) as HTMLInputElement
    input.focus()
    fireEvent.change(input, {
      target: { value: `https://open.spotify.com/playlist/${ID}?si=abc` },
    })
    fireEvent.click(screen.getByRole('button', { name: /start experience/i }))

    const preparing = await screen.findByRole('button', { name: /preparing/i })
    expect((preparing as HTMLButtonElement).disabled).toBe(true)
    expect(input.disabled).toBe(true)

    await waitFor(() => expect(screen.getByText('Playlist route')).toBeTruthy(), {
      timeout: 2500,
    })
    expect(screen.queryByRole('alert')).toBeNull()
  })
})
