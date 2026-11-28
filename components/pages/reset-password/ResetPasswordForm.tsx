"use client";

import React, { useRef, useState } from "react";
import { Titulo } from "@/components/ui/Titulo";
import clsx from "clsx";
import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import type { Dictionary } from "@/types/dictionary";
import type { ErrorCode } from "@/types/actions";
import { useFormAction } from "@/lib/hooks/useFormAction";
import { resetPasswordAction } from "@/lib/actions/userActions";
import { fieldErrorText, hasErrors, type FieldErrors } from "@/lib/validations/types";
import { Locale } from "@/lib/routes";

import {
    TurnstileWidget,
    TurnstileHandle,
} from "@/components/ui/TurnstileWidget";
import { AnimatedInput } from "@/components/ui/animated/AnimatedInput";
import { validateResetPassword } from "@/lib/validations/resetPassword";

type FormFieldErrors = FieldErrors<"password" | "samePassword"> & { captcha?: true };


export default function ResetPasswordForm({
    dict,
    locale,
    token,
}: {
    dict: Dictionary["ResetPasswordForm"];
    locale: Locale;
    token: string;
}) {
    const formRef = useRef<HTMLFormElement>(null);
    const captchaRef = useRef<TurnstileHandle>(null);

    const [password, setPassword] = useState<string>("");
    const [samePassword, setSamePassword] = useState<string>("");
    const [errors, setErrors] = useState<FormFieldErrors>({});

    const { run, isLoading, response } = useFormAction(resetPasswordAction);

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
            ...validateResetPassword({ password, samePassword }),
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

        formData.set("token", token);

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
                        "bg-green-600 text-lg px-8 py-4 text-green-200": response?.success === true,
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
            {response?.success === true ? (
                <div>
                    {response?.success === true &&
                        renderServerResponse()}
                </div>
            ) : (
                <>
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
                                id="password" type="password" direction="right"
                                placeholder={dict.inputs.password.placeholder}
                                value={password} error={fieldErrorText(errors.password, dict.inputs.password)}
                                toggleLabels={dict.inputs.passwordToggle}
                                onChange={(e) => { setPassword(e.target.value); clearError("password"); }}
                            />

                            <AnimatedInput
                                id="samePassword" type="password" direction="right"
                                placeholder={dict.inputs.samePassword.placeholder}
                                value={samePassword} error={fieldErrorText(errors.samePassword, dict.inputs.samePassword)}
                                toggleLabels={dict.inputs.passwordToggle}
                                onChange={(e) => { setSamePassword(e.target.value); clearError("samePassword"); }}
                            />


                            <TurnstileWidget
                                ref={captchaRef}
                                locale={locale}
                                error={errors.captcha ? dict.inputs.captcha.requiredError : undefined}
                            />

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
                </>
            )}

        </div>
    );
}
