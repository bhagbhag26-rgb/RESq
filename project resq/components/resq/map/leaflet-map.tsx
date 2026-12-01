'use client'

import { useEffect, useRef } from 'react'
import 'leaflet/dist/leaflet.css'
import type { Map as LMap, LayerGroup } from 'leaflet'
import { ACCESS_LABELS, DAMAGE_LABELS, PRIORITY_COLORS } from '@/lib/format'
import type { ScoredRecord } from '@/lib/types'

export interface LayerVisibility {
  zones: boolean
  people: boolean
  buildings: boolean
  roads: boolean
}

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
}

function popupHtml(r: ScoredRecord) {
  const tag =
    r.source === 'demo'
      ? '<span style="color:#fbbf24;font:600 10px monospace;letter-spacing:.08em">DEMO · illustrative position, not an actual incident location</span>'
      : '<span style="color:#22d3ee;font:600 10px monospace;letter-spacing:.08em">MODEL · coordinates as supplied</span>'
  return `<div style="min-width:200px;font-size:12px;line-height:1.5">
    ${tag}
    <p style="margin:4px 0 2px;font-weight:600;font-size:13px">${esc(r.zoneName)}</p>
    <p style="margin:0;color:#94a3bd">${esc(r.mission)}</p>
    <p style="margin:6px 0 0"><b style="color:${PRIORITY_COLORS[r.level]}">${r.level}</b> · score ${r.score.toFixed(1)}</p>
    <p style="margin:0">Damage: ${DAMAGE_LABELS[r.damage]} (${Math.round(r.confidence * 100)}%)</p>
    <p style="margin:0">People: ${r.peopleDetected} · Buildings: ${r.buildingsAffected}</p>
    <p style="margin:0">Roads: ${ACCESS_LABELS[r.roadAccess]}, ${r.roadsDamaged} damaged</p>
  </div>`
}

function glyph(bg: string, label: string, shape: 'circle' | 'square' | 'diamond') {
  const radius = shape === 'circle' ? '50%' : '3px'
  const rotate = shape === 'diamond' ? 'transform:rotate(45deg);' : ''
  const inner = shape === 'diamond' ? 'transform:rotate(-45deg);display:block' : ''
  return `<div style="width:20px;height:20px;border-radius:${radius};${rotate}background:${bg};border:2px solid #070d1a;display:flex;align-items:center;justify-content:center;color:#04121a;font:700 9px monospace;box-shadow:0 1px 4px rgba(0,0,0,.5)"><span style="${inner}">${label}</span></div>`
}

export default function LeafletMap({
  records,
  layers,
  focusId,
}: {
  records: ScoredRecord[]
  layers: LayerVisibility
  focusId: string | null
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<LMap | null>(null)
  const groupRef = useRef<LayerGroup | null>(null)
  const LRef = useRef<typeof import('leaflet') | null>(null)

  useEffect(() => {
    let cancelled = false
    import('leaflet').then((L) => {
      if (cancelled || !containerRef.current || mapRef.current) return
      LRef.current = L
      const map = L.map(containerRef.current, { zoomControl: true, worldCopyJump: true }).setView([20, 0], 2)
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        className: 'resq-tiles',
      }).addTo(map)
      groupRef.current = L.layerGroup().addTo(map)
      mapRef.current = map
      draw()
    })
    return () => {
      cancelled = true
      mapRef.current?.remove()
      mapRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const draw = () => {
    const L = LRef.current
    const map = mapRef.current
    const group = groupRef.current
    if (!L || !map || !group) return
    group.clearLayers()
    const bounds: [number, number][] = []

    records.forEach((r) => {
      if (!r.coordinates) return
      const { lat, lng } = r.coordinates
      bounds.push([lat, lng])
      const color = PRIORITY_COLORS[r.level]

      if (layers.zones) {
        L.circle([lat, lng], {
          radius: 150 + r.score * 4,
          color,
          weight: 1.5,
          fillColor: color,
          fillOpacity: 0.18,
          dashArray: r.source === 'demo' ? '4 4' : undefined,
        })
          .bindPopup(popupHtml(r))
          .addTo(group)
      }

      const glyphs: { show: boolean; html: string; anchor: [number, number]; title: string }[] = [
        { show: layers.people && r.peopleDetected > 0, html: glyph('#22d3ee', String(Math.min(r.peopleDetected, 99)), 'circle'), anchor: [24, 10], title: `${r.peopleDetected} people detected` },
        { show: layers.buildings && r.buildingsAffected > 0, html: glyph('#fb923c', String(Math.min(r.buildingsAffected, 99)), 'square'), anchor: [-4, 10], title: `${r.buildingsAffected} buildings affected` },
        {
          show: layers.roads && (r.roadAccess !== 'open' || r.roadsDamaged > 0),
          html: glyph(r.roadAccess === 'blocked' ? '#f87171' : '#facc15', r.roadAccess === 'blocked' ? 'X' : '!', 'diamond'),
          anchor: [10, -6],
          title: `Road access: ${ACCESS_LABELS[r.roadAccess]}`,
        },
      ]
      glyphs.forEach((g) => {
        if (!g.show) return
        L.marker([lat, lng], {
          icon: L.divIcon({ html: g.html, className: '', iconSize: [20, 20], iconAnchor: g.anchor }),
          title: g.title,
          alt: g.title,
          keyboard: true,
        })
          .bindPopup(popupHtml(r))
          .addTo(group)
      })
    })

    if (bounds.length > 0) map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 })
  }

  useEffect(() => {
    draw()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [records, layers])

  useEffect(() => {
    const map = mapRef.current
    const r = records.find((x) => x.id === focusId)
    if (map && r?.coordinates) map.setView([r.coordinates.lat, r.coordinates.lng], 15)
  }, [focusId, records])

  return <div ref={containerRef} className="h-full w-full" role="application" aria-label="Interactive map of zones with coordinates" />
}
