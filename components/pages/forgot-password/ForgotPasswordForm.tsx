"use client";

import React, { useRef, useState } from "react";
import { Titulo } from "@/components/ui/Titulo";
import clsx from "clsx";
import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import type { Dictionary } from "@/types/dictionary";
import type { ErrorCode } from "@/types/actions";
import { useFormAction } from "@/lib/hooks/useFormAction";
import { forgotPasswordAction } from "@/lib/actions/userActions";
import { fieldErrorText, hasErrors, type FieldErrors } from "@/lib/validations/types";
import { Locale } from "@/lib/routes";

import {
    TurnstileWidget,
    TurnstileHandle,
} from "@/components/ui/TurnstileWidget";
import { AnimatedInput } from "@/components/ui/animated/AnimatedInput";
import { validateForgotPassword } from "@/lib/validations/forgotPassword";

type FormFieldErrors = FieldErrors<"email"> & { captcha?: true };


export default function ForgotPasswordForm({
    dict,
    locale,
}: {
    dict: Dictionary["ForgotPasswordForm"];
    locale: Locale;
}) {
    const formRef = useRef<HTMLFormElement>(null);
    const captchaRef = useRef<TurnstileHandle>(null);

    const [email, setEmail] = useState<string>("");
    const [errors, setErrors] = useState<FormFieldErrors>({});

    const { run, isLoading, response } = useFormAction(forgotPasswordAction);

    const ERROR_TEXT: Record<ErrorCode, string> = {
        INVALID_CAPTCHA: dict.inputs.captcha.requiredError,
        INVALID_INPUT: dict.inputs.statusMessage.error,
        USERNAME_EXISTS: dict.inputs.statusMessage.error,
        EMAIL_EXISTS: dict.inputs.statusMessage.error,
        UNKNOWN: dict.inputs.statusMessage.error,
    };

    const clearError = (field: keyof FormFieldErrors) =>
        setErrors((prev) => ({ ...prev, [field]: undefined }));

    const validateForm = (turnstileToken: string | null) => {
        const newErrors: FormFieldErrors = {
            ...validateForgotPassword({ email }),
            ...(!turnstileToken?.trim() && { captcha: true as const }),
        };
        setErrors(newErrors);

        if (hasErrors(newErrors)) {
            captchaRef.current?.reset();
            return false;
        }
        return true;
    };

    const handleFormSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!formRef.current || isLoading) return;

        const formData = new FormData(formRef.current);
        const turnstileToken = formData.get("cf-turnstile-response") as
            | string
            | null;

        if (!validateForm(turnstileToken)) return;

        await run(formData);

        captchaRef.current?.reset();
    };

    const renderServerResponse = () => {
        if (!response) return null;

        return (
            <div
                className={clsx(
                    "text-center",
                    { "text-red-600": response?.success === false },
                    {
                        "bg-green-600 px-6 py-2 text-green-200": response?.success === true,
                    },
                )}
            >
                {response?.success === true ? (
                    <p>
                        {dict.inputs.statusMessage.success}
                    </p>
                ) : (
                    <p>{ERROR_TEXT[response.code ?? "UNKNOWN"]}</p>
                )}
            </div>
        );
    };

    return (
        <div className="container relative z-10">
            <motion.div
                initial={{ opacity: 0, y: -50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
            >
                <Titulo
                    as={"h1"}
                    position="center"
                    className="text-2xl sm:text-4xl font-bold my-4"
                >
                    {dict.title} <span className="text-corporative">#</span>
                </Titulo>
            </motion.div>
            <div className="max-w-2xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: -50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                >
                    <p className="text-lg">{dict.description}</p>
                </motion.div>

                <form ref={formRef} onSubmit={handleFormSubmit}>
                    <AnimatedInput
                        id="email"
                        type="text"
                        direction="left"
                        placeholder={dict.inputs.email.placeholder}
                        value={email}
                        error={fieldErrorText(errors.email, dict.inputs.email)}
                        onChange={(e) => {
                            setEmail(e.target.value);
                            clearError("email");
                        }}
                    />

                    <TurnstileWidget
                        ref={captchaRef}
                        locale={locale}
                        error={errors.captcha ? dict.inputs.captcha.requiredError : undefined}
                    />
                    <div>
                        {response?.success === true &&
                            renderServerResponse()}
                    </div>

                    <motion.div
                        initial={{ opacity: 0, y: 50 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        className="mt-4"
                    >
                        <div className="flex gap-4 flex-wrap items-center">
                            <button
                                type="submit"
                                disabled={isLoading} aria-busy={isLoading}
                                className="cursor-pointer px-6 py-4 text-lg flex items-center justify-center gap-2 bg-corporative text-white transition-all hover:bg-white hover:text-black disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="animate-spin" />{" "}
                                        {dict.inputs.submit.loading}
                                    </>
                                ) : (
                                    dict.inputs.submit.placeholder
                                )}
                            </button>
                            <div>
                                {response?.success === false && renderServerResponse()}
                            </div>
                        </div>
                    </motion.div>
                </form>
            </div>
        </div>
    );
}
