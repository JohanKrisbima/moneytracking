import type { ChangeEvent } from "react";

type CurrencyInputProps = {
    label?: string;
    name?: string;
    id?: string;
    value: string | number;
    onValueChange: (rawValue: string) => void;
    placeholder?: string;
    error?: string;
    autoFocus?: boolean;
    disabled?: boolean;
    className?: string;
};

function extractNumericDigits(value: string | number): string {
    if (value === null || value === undefined || value === "") return "";

    // Tangani string desimal dari database (misal "5000000.00" -> "5000000")
    const str = String(value);
    const integerPart = str.includes(".") ? str.split(".")[0] : str;
    const digits = integerPart.replace(/\D/g, "");

    return digits.replace(/^0+(?=\d)/, "");
}

function formatThousands(digits: string): string {
    if (!digits) return "";
    return new Intl.NumberFormat("id-ID").format(Number(digits));
}

export default function CurrencyInput({
    label,
    name = "amount",
    id,
    value,
    onValueChange,
    placeholder = "0",
    error,
    autoFocus = false,
    disabled = false,
    className = "",
}: CurrencyInputProps) {
    const inputId = id || name;
    const rawDigits = extractNumericDigits(value);
    const displayValue = formatThousands(rawDigits);

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const digits = e.target.value
            .replace(/\D/g, "")
            .replace(/^0+(?=\d)/, "");
        onValueChange(digits);
    };

    return (
        <div className="space-y-1.5">
            {label && (
                <label
                    htmlFor={inputId}
                    className="block text-xs font-semibold uppercase tracking-wider text-[#6B6560]"
                >
                    {label}
                </label>
            )}

            <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-sm font-semibold text-[#6B6560]">
                    Rp
                </span>

                <input
                    id={inputId}
                    name={name}
                    type="text"
                    inputMode="numeric"
                    value={displayValue}
                    onChange={handleChange}
                    placeholder={placeholder}
                    autoFocus={autoFocus}
                    disabled={disabled}
                    autoComplete="off"
                    className={`w-full rounded-xl border border-black/10 bg-white/60 py-2.5 pl-11 pr-4 font-[Inter] text-sm font-semibold tabular-nums text-[#2B2724] outline-none transition placeholder:font-normal placeholder:text-[#6B6560]/60 focus:border-[#C2632A] focus:bg-white focus:ring-2 focus:ring-[#C2632A]/20 ${
                        error
                            ? "border-red-500 focus:border-red-500 focus:ring-red-200"
                            : ""
                    } ${className}`}
                />
            </div>

            {error && <p className="text-xs text-red-500">{error}</p>}
        </div>
    );
}
