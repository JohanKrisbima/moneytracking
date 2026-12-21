<?php

namespace App\Exports;

use Carbon\Carbon;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithColumnFormatting;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class ReportExport implements FromCollection, WithHeadings, WithMapping, ShouldAutoSize, WithColumnFormatting, WithStyles
{
    public function __construct(
        protected Collection $transactions,
        protected string $monthLabel,
    ) {}

    public function collection(): Collection
    {
        return $this->transactions;
    }

    public function headings(): array
    {
        return [
            'Tanggal',
            'Tipe',
            'Kategori',
            'Dompet',
            'Nominal (Rp)',
            'Catatan',
        ];
    }

    public function map($transaction): array
    {
        return [
            Carbon::parse($transaction->transaction_date)->format('d/m/Y'),
            $transaction->type === 'income' ? 'Pemasukan' : 'Pengeluaran',
            $transaction->category?->name ?? 'Tanpa Kategori',
            $transaction->wallet?->name ?? '-',
            (float) $transaction->amount,
            $transaction->description ?? '-',
        ];
    }

    public function columnFormats(): array
    {
        return [
            'E' => '#,##0',
        ];
    }

    public function styles(Worksheet $sheet): array
    {
        $rowCount = $this->transactions->count();
        $lastDataRow = $rowCount + 1;

        // 1. Styling baris Header (A1:F1) dengan warna Terracotta MoneyTrack
        $sheet->getStyle('A1:F1')->applyFromArray([
            'font' => [
                'bold'  => true,
                'color' => ['argb' => 'FFFFFFFF'],
                'size'  => 11,
            ],
            'fill' => [
                'fillType'   => Fill::FILL_SOLID,
                'startColor' => ['argb' => 'FFC2632A'],
            ],
            'alignment' => [
                'horizontal' => Alignment::HORIZONTAL_CENTER,
                'vertical'   => Alignment::VERTICAL_CENTER,
            ],
        ]);
        $sheet->getRowDimension(1)->setRowHeight(26);

        // 2. Border tabel untuk seluruh baris data + header
        $sheet->getStyle("A1:F{$lastDataRow}")->applyFromArray([
            'borders' => [
                'allBorders' => [
                    'borderStyle' => Border::BORDER_THIN,
                    'color'       => ['argb' => 'FFD6CFC7'],
                ],
            ],
        ]);

        // Rata tengah untuk kolom Tanggal & Tipe, rata kanan untuk Nominal
        if ($rowCount > 0) {
            $sheet->getStyle("A2:B{$lastDataRow}")
                ->getAlignment()
                ->setHorizontal(Alignment::HORIZONTAL_CENTER);
            $sheet->getStyle("E2:E{$lastDataRow}")
                ->getAlignment()
                ->setHorizontal(Alignment::HORIZONTAL_RIGHT);
        }

        // 3. Tambahkan tabel Ringkasan di bawah data transaksi
        $totalIncome = (float) $this->transactions->where('type', 'income')->sum('amount');
        $totalExpense = (float) $this->transactions->where('type', 'expense')->sum('amount');
        $netCashFlow = $totalIncome - $totalExpense;

        $summaryStart = $lastDataRow + 2;
        $summaryEnd = $summaryStart + 2;

        $sheet->setCellValue("D{$summaryStart}", 'Total Pemasukan');
        $sheet->setCellValue("E{$summaryStart}", $totalIncome);

        $sheet->setCellValue('D' . ($summaryStart + 1), 'Total Pengeluaran');
        $sheet->setCellValue('E' . ($summaryStart + 1), $totalExpense);

        $sheet->setCellValue('D' . ($summaryStart + 2), 'Arus Kas Bersih');
        $sheet->setCellValue('E' . ($summaryStart + 2), $netCashFlow);

        $sheet->getStyle("D{$summaryStart}:E{$summaryEnd}")->applyFromArray([
            'font' => ['bold' => true],
            'borders' => [
                'allBorders' => [
                    'borderStyle' => Border::BORDER_THIN,
                    'color'       => ['argb' => 'FFD6CFC7'],
                ],
            ],
            'fill' => [
                'fillType'   => Fill::FILL_SOLID,
                'startColor' => ['argb' => 'FFF5F1EA'],
            ],
        ]);

        $sheet->getStyle("E{$summaryStart}:E{$summaryEnd}")
            ->getNumberFormat()
            ->setFormatCode('#,##0');
        $sheet->getStyle("E{$summaryStart}:E{$summaryEnd}")
            ->getAlignment()
            ->setHorizontal(Alignment::HORIZONTAL_RIGHT);

        return [];
    }
}
