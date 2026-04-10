import { useState } from 'react'
import type { Car } from '../../data/cars'
import { Modal } from '../../components/Modal'
import { PageHeader } from '../../components/PageHeader'
import { formatPhp } from '../../lib/currency'
import { createCar, deleteCar, updateCar } from '../../lib/cars'
import { useCarsCatalog } from '../../hooks/useCarsCatalog'
import { ui } from '../../lib/ui'

type DialogState = { mode: 'closed' } | { mode: 'add' } | { mode: 'edit'; car: Car }

const MAX_IMAGE_FILE_BYTES = 2_500_000

function newEmptyForm() {
  return {
    make: '',
    model: '',
    year: String(new Date().getFullYear()),
    dailyRate: '',
    category: '',
    image: '',
    description: '',
  }
}

function readImageFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please choose an image file (JPEG, PNG, WebP, or GIF).'))
      return
    }
    if (file.size > MAX_IMAGE_FILE_BYTES) {
      reject(new Error('Image is too large. Use a file under about 2.5 MB.'))
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result
      if (typeof result === 'string') resolve(result)
      else reject(new Error('Could not read the image.'))
    }
    reader.onerror = () => reject(new Error('Could not read the image.'))
    reader.readAsDataURL(file)
  })
}

export function AdminCarsManagementPage() {
  const cars = useCarsCatalog()
  const [dialog, setDialog] = useState<DialogState>({ mode: 'closed' })
  const [form, setForm] = useState(newEmptyForm)
  const [formError, setFormError] = useState<string | null>(null)

  const modalOpen = dialog.mode !== 'closed'
  const modalTitle =
    dialog.mode === 'add' ? 'Add vehicle' : dialog.mode === 'edit' ? 'Edit vehicle' : ''
  const fileInputKey =
    dialog.mode === 'add' ? 'add' : dialog.mode === 'edit' ? dialog.car.id : 'closed'

  function openAdd() {
    setForm(newEmptyForm())
    setFormError(null)
    setDialog({ mode: 'add' })
  }

  function openEdit(car: Car) {
    setForm({
      make: car.make,
      model: car.model,
      year: String(car.year),
      dailyRate: String(car.dailyRate),
      category: car.category,
      image: car.image,
      description: car.description,
    })
    setFormError(null)
    setDialog({ mode: 'edit', car })
  }

  function closeDialog() {
    setDialog({ mode: 'closed' })
    setFormError(null)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setFormError(null)
    const make = form.make.trim()
    const model = form.model.trim()
    const category = form.category.trim()
    const image = form.image.trim()
    const description = form.description.trim()
    const year = Number(form.year)
    const dailyRate = Number(form.dailyRate)

    if (!make || !model || !category || !image) {
      setFormError('Make, model, category, and a vehicle image are required.')
      return
    }
    if (!Number.isFinite(year) || year < 1900 || year > 2100) {
      setFormError('Enter a valid year.')
      return
    }
    if (!Number.isFinite(dailyRate) || dailyRate <= 0) {
      setFormError('Daily rate (PHP) must be a positive number.')
      return
    }

    if (dialog.mode === 'add') {
      createCar({ make, model, year, dailyRate, category, image, description })
      closeDialog()
      return
    }
    if (dialog.mode === 'edit') {
      updateCar(dialog.car.id, {
        make,
        model,
        year,
        dailyRate,
        category,
        image,
        description,
      })
      closeDialog()
    }
  }

  function handleDelete(car: Car) {
    const ok = window.confirm(
      `Remove ${car.make} ${car.model} from cars management? Existing bookings will still reference this vehicle ID.`,
    )
    if (!ok) return
    deleteCar(car.id)
  }

  return (
    <div>
      <PageHeader
        eyebrow="Admin"
        title="Cars management"
        description="Add, edit, or remove vehicles. Upload a photo from your device for each car; daily rates are in PHP and drive booking totals."
        actions={
          <button type="button" onClick={openAdd} className={ui.btnPrimary}>
            Add vehicle
          </button>
        }
      />

      <div className={ui.section}>
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead className={ui.tableHead}>
              <tr>
                <th className={ui.tableTh}>Vehicle</th>
                <th className={ui.tableTh}>Category</th>
                <th className={ui.tableTh}>Year</th>
                <th className={ui.tableTh}>Price / day (PHP)</th>
                <th className={`${ui.tableTh} min-w-[200px]`}>Description</th>
                <th className={ui.tableTh}>Actions</th>
              </tr>
            </thead>
            <tbody className={ui.tableBody}>
              {cars.length === 0 ? (
                <tr>
                  <td colSpan={6} className={ui.tableEmpty}>
                    No vehicles in the catalog. Add one or clear browser storage to restore the demo
                    data.
                  </td>
                </tr>
              ) : (
                cars.map((car) => (
                  <tr key={car.id} className="transition hover:bg-slate-50/80">
                    <td className={ui.tableTd}>
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100 ring-1 ring-slate-900/5">
                          <img src={car.image} alt="" className="h-full w-full object-cover" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-slate-900">
                            {car.make} {car.model}
                          </div>
                          <div className="text-xs text-slate-400">ID: {car.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className={`${ui.tableTd} text-slate-700`}>{car.category}</td>
                    <td className={`${ui.tableTd} tabular-nums text-slate-700`}>{car.year}</td>
                    <td className={`${ui.tableTd} font-medium tabular-nums text-slate-900`}>
                      {formatPhp(car.dailyRate)}
                    </td>
                    <td className={`${ui.tableTd} max-w-xs text-slate-600`}>
                      <span className="line-clamp-2">{car.description || '—'}</span>
                    </td>
                    <td className={ui.tableTd}>
                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => openEdit(car)}
                          className={`${ui.linkBrand} text-xs`}
                        >
                          Edit
                        </button>
                        <button type="button" onClick={() => handleDelete(car)} className={ui.linkDanger}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={closeDialog}
        title={modalTitle}
        titleId="cars-management-dialog-title"
        size="lg"
      >
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {formError ? <p className={ui.alertError}>{formError}</p> : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="car-mgr-make" className={ui.formLabel}>
                Make
              </label>
              <input
                id="car-mgr-make"
                value={form.make}
                onChange={(e) => setForm((f) => ({ ...f, make: e.target.value }))}
                className={ui.formInput}
                required
              />
            </div>
            <div>
              <label htmlFor="car-mgr-model" className={ui.formLabel}>
                Model
              </label>
              <input
                id="car-mgr-model"
                value={form.model}
                onChange={(e) => setForm((f) => ({ ...f, model: e.target.value }))}
                className={ui.formInput}
                required
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="car-mgr-year" className={ui.formLabel}>
                Year
              </label>
              <input
                id="car-mgr-year"
                type="number"
                value={form.year}
                onChange={(e) => setForm((f) => ({ ...f, year: e.target.value }))}
                className={ui.formInput}
                min={1900}
                max={2100}
                required
              />
            </div>
            <div>
              <label htmlFor="car-mgr-rate" className={ui.formLabel}>
                Daily rate (PHP)
              </label>
              <input
                id="car-mgr-rate"
                type="number"
                step="0.01"
                min="0.01"
                value={form.dailyRate}
                onChange={(e) => setForm((f) => ({ ...f, dailyRate: e.target.value }))}
                className={ui.formInput}
                required
              />
            </div>
          </div>
          <div>
            <label htmlFor="car-mgr-cat" className={ui.formLabel}>
              Category
            </label>
            <input
              id="car-mgr-cat"
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              className={ui.formInput}
              required
            />
          </div>
          <div>
            <span className={ui.formLabel}>Vehicle photo</span>
            <p className="mt-1 text-xs text-slate-500">
              Choose an image from your device. It is stored in this browser only (as part of the demo
              catalog).
            </p>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-start">
              <input
                id={`car-mgr-file-${fileInputKey}`}
                key={fileInputKey}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="sr-only"
                onChange={async (e) => {
                  const file = e.target.files?.[0]
                  if (!file) return
                  setFormError(null)
                  try {
                    const dataUrl = await readImageFileAsDataUrl(file)
                    setForm((f) => ({ ...f, image: dataUrl }))
                  } catch (err) {
                    setFormError(err instanceof Error ? err.message : 'Invalid image.')
                    e.target.value = ''
                  }
                }}
              />
              <label
                htmlFor={`car-mgr-file-${fileInputKey}`}
                className={`${ui.btnSecondary} inline-flex w-fit cursor-pointer text-sm`}
              >
                Choose image
              </label>
              {form.image ? (
                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-2 pr-3">
                  <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-white ring-1 ring-slate-900/10">
                    <img src={form.image} alt="" className="h-full w-full object-cover" />
                  </div>
                  <p className="text-xs text-slate-600">
                    {dialog.mode === 'edit' ? 'Current or newly selected preview.' : 'Preview'}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-amber-800">No image selected yet.</p>
              )}
            </div>
          </div>
          <div>
            <label htmlFor="car-mgr-desc" className={ui.formLabel}>
              Description
            </label>
            <textarea
              id="car-mgr-desc"
              rows={4}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className={ui.formTextarea}
              placeholder="Short summary for customers browsing vehicles"
            />
          </div>
          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <button type="button" onClick={closeDialog} className={ui.btnGhost}>
              Cancel
            </button>
            <button type="submit" className={ui.btnPrimary}>
              {dialog.mode === 'add' ? 'Create' : 'Save'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
