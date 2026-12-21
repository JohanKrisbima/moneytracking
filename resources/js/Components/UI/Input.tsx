import { Eye, EyeOff } from "lucide-react";
import { useState, type InputHTMLAttributes } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
    label?: string;
    error?: string;
};

export default function Input({
    label,
    error,
    className = "",
    id,
    type,
    ...props
}: InputProps) {
    const inputId = id || props.name;
    const isPassword = type === "password";
    const [showPassword, setShowPassword] = useState(false);

    const resolvedType = isPassword
        ? showPassword
            ? "text"
            : "password"
        : type;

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
                <input
                    id={inputId}
                    type={resolvedType}
                    {...props}
                    className={`w-full rounded-xl border border-black/10 bg-white/60 px-4 py-2.5 text-sm text-[#2B2724] outline-none transition placeholder:text-[#6B6560]/60 focus:border-[#C2632A] focus:bg-white focus:ring-2 focus:ring-[#C2632A]/20 ${
                        isPassword ? "pr-11" : ""
                    } ${
                        error
                            ? "border-red-500 focus:border-red-500 focus:ring-red-200"
                            : ""
                    } ${className}`}
                />

                {isPassword && (
                    <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                            showPassword
                                ? "Sembunyikan password"
                                : "Lihat password"
                        }
                        tabIndex={-1}
                        className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-[#6B6560] transition hover:text-[#2B2724]"
                    >
                        {showPassword ? (
                            <EyeOff size={17} />
                        ) : (
                            <Eye size={17} />
                        )}
                    </button>
                )}
            </div>
            {error && <p className="text-xs text-red-500">{error}</p>}
        </div>
    );
}
