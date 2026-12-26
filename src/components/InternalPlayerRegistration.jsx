import { useState } from "react";
import { useAppSelector } from "../store/hooks";

const empty = { name: "", email: "" };
const input = "w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-teal-600";

export default function InternalPlayerRegistration({ onClose, onRegister }) {
    const [values, setValues] = useState(empty);
    const { status } = useAppSelector((s) => s.auth);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const change = (e) => setValues({ ...values, [e.target.name]: e.target.value });

    const submit = async () => {
        const name = values.name.trim();
        const email = values.email.trim();
        if (!name || !email) return setError("Fill in all fields.");
        if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter a valid email address.");

        setError("");
        setSaving(true);
        try {
            await onRegister?.({ name, email });
            setValues(empty);
            // onClose?.();
        } catch (err) {
            setError(err.message || "Registration failed. Try again.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div role="dialog" aria-modal="true" aria-labelledby="player-title" className="w-full max-w-sm space-y-3 rounded-xl bg-white p-6 text-slate-900 shadow-xl">
                <div className="flex justify-between justify-between">
                    <h2 id="player-title" className="text-xl font-semibold">Info</h2>
                    <button type="button" onClick={onClose} className="text-xl cursor-pointer">X</button>
                </div>
                <input name="name" autoFocus aria-label="Name" placeholder="Name" value={values.name} onChange={change} className={input} />
                <input name="email" type="email" aria-label="Email" placeholder="Email" value={values.email} onChange={change} className={input} />
                {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
                <div className="flex gap-2">
                    <button type="button" onClick={submit} disabled={status !=='idle'} className="flex-1 rounded-lg bg-teal-700 py-2 text-white disabled:opacity-60">
                        {!status ? "Registering…" : "Register"}
                    </button>
                </div>
            </div>
        </div>
    );
}