import { AdminCrudPage } from '@/components/admin/AdminCrudPage'
import { contentService } from '@/services/contentService'

const columns = [
  { label: 'Donor', key: 'donorName' },
  { label: 'Email', key: 'donorEmail' },
  {
    label: 'Amount',
    key: 'amount',
    render: (v) => (v != null ? `INR ${Number(v).toLocaleString('en-IN')}` : '-'),
  },
  { label: 'Purpose', key: 'purpose' },
  {
    label: 'Method / Ref',
    key: 'paymentMethod',
    render: (_v, row) => (
      <span className="text-xs">
        <span className="font-semibold uppercase text-[#18324a]">{row.paymentMethod || 'UPI'}</span>
        {row.transactionRef && (
          <span className="block text-[#617284] font-mono">{row.transactionRef}</span>
        )}
        {row.razorpayPaymentId && (
          <span className="block text-[#617284] font-mono">{row.razorpayPaymentId}</span>
        )}
      </span>
    ),
  },
  {
    label: 'Date',
    key: 'createdAt',
    render: (v) => (v ? new Date(v).toLocaleDateString() : '-'),
  },
]

const fields = [
  {
    name: 'status',
    label: 'Verification Status',
    type: 'select',
    options: ['pending', 'paid', 'failed', 'refunded'],
    required: true,
  },
  {
    name: 'notes',
    label: 'Reconciliation Notes',
    type: 'textarea',
  },
]

export default function ManageDonations() {
  return (
    <AdminCrudPage
      title="Manage Donations"
      description="Review church offerings and giving records, verify offline UPI transactions, and reconcile donor accounts."
      columns={columns}
      fields={fields}
      fetchFn={contentService.donations}
      updateFn={contentService.updateDonationStatus}
      labelKey="donorName"
    />
  )
}
