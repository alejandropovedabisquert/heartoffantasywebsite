"use client";

import React, { useRef, useState } from "react";
import { Titulo } from "@/components/ui/Titulo";
import clsx from "clsx";
import { validateRegister } from "@/lib/validations/register";
import { fieldErrorText, hasErrors, type FieldErrors } from "@/lib/validations/types";
import { useFormAction } from "@/lib/hooks/useFormAction";
import { registerAction } from "@/lib/actions/userActions";
import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import type { Dictionary } from "@/types/dictionary";
import type { ErrorCode } from "@/types/actions";
import type { User } from "@/types/user";
import LocalizedLink from "../../ui/LocalizedLink";
import { Locale } from "@/lib/routes";

import { TurnstileWidget, TurnstileHandle } from "@/components/ui/TurnstileWidget";
import { AnimatedInput } from "@/components/ui/animated/AnimatedInput";

type FormFieldErrors = FieldErrors<keyof User> & { captcha?: true; terms?: true };

export default function RegisterForm({
  dict,
  locale,
}: {
  dict: Dictionary["RegisterForm"];
  locale: Locale;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const captchaRef = useRef<TurnstileHandle>(null);

  const [username, setUsername] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [acceptedTerms, setAcceptedTerms] = useState<boolean>(false);
  const [errors, setErrors] = useState<FormFieldErrors>({});
  const [submittedEmail, setSubmittedEmail] = useState<string>("");

  const { run, isLoading, response } = useFormAction(registerAction);

  const ERROR_TEXT: Record<ErrorCode, string> = {
    USERNAME_EXISTS: dict.inputs.usernameExists.text,
    EMAIL_EXISTS: dict.inputs.emailExists.text,
    INVALID_CAPTCHA: dict.inputs.captcha.requiredError,
    INVALID_INPUT: dict.inputs.errorMessage.text,
    UNKNOWN: dict.inputs.errorMessage.text,
  };

  const clearError = (field: keyof FormFieldErrors) =>
    setErrors((prev) => ({ ...prev, [field]: undefined }));

  const validateForm = (turnstileToken: string | null) => {
    const newErrors: FormFieldErrors = {
      ...validateRegister({ username, email, password }),
      ...(!turnstileToken?.trim() && { captcha: true as const }),
      ...(!acceptedTerms && { terms: true as const }),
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
    if (!validateForm(formData.get("cf-turnstile-response") as string | null)) return;

    setSubmittedEmail(email);
    await run(formData);
    captchaRef.current?.reset();
  };

  const renderServerResponse = () => {
    if (!response) return null;

    return (
      <div
        className={clsx(
          "text-center",
          { "text-red-600": !response.success },
          { "bg-green-600 px-6 py-2 text-green-200": response.success }
        )}
      >
        {response.success ? (
          <p>
            {dict.inputs.successMessage.text_a} {submittedEmail}{" "}
            {dict.inputs.successMessage.text_b}
          </p>
        ) : (
          <p>{ERROR_TEXT[response.code ?? "UNKNOWN"]}</p>
        )}
      </div>
    );
  };

  return (
    <div className="container relative z-10">
      <motion.div initial={{ opacity: 0, y: -50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
        <Titulo as={"h1"} position="center" className="text-2xl sm:text-4xl font-bold my-4">
          {dict.title} <span className="text-corporative">#</span>
        </Titulo>
      </motion.div>

      <div className="max-w-2xl mx-auto">
        <motion.div
          className="bg-gray-800 text-white p-4 mb-6"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h3 className="font-bold mb-2">{dict.disclaimer.title}</h3>
          <p className="text-base" dangerouslySetInnerHTML={{ __html: dict.disclaimer.text }} />
        </motion.div>

        <form ref={formRef} onSubmit={handleFormSubmit}>
          
          <AnimatedInput 
            id="username" type="text" direction="right"
            placeholder={dict.inputs.username.placeholder} 
            value={username} error={fieldErrorText(errors.username, dict.inputs.username)}
            onChange={(e) => { setUsername(e.target.value); clearError("username"); }} 
          />

          <AnimatedInput 
            id="email" type="text" direction="left"
            placeholder={dict.inputs.email.placeholder} 
            value={email} error={fieldErrorText(errors.email, dict.inputs.email)}
            onChange={(e) => { setEmail(e.target.value); clearError("email"); }} 
          />

          <AnimatedInput 
            id="password" type="password" direction="right"
            placeholder={dict.inputs.password.placeholder} 
            value={password} error={fieldErrorText(errors.password, dict.inputs.password)}
            toggleLabels={dict.inputs.passwordToggle}
            onChange={(e) => { setPassword(e.target.value); clearError("password"); }} 
          />

          {/* Términos y Condiciones */}
          <motion.div initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <label className="flex items-center my-4">
              <input type="checkbox" className="mr-2" checked={acceptedTerms}
                onChange={(e) => { setAcceptedTerms(e.target.checked); clearError("terms"); }}
              />
              <span className="text-base">
                {dict.inputs.conditions.label}{" "}
                <LocalizedLink className="underline" target="_blank" rel="noopener noreferrer" href="/privacy-policy" locale={locale}>
                  {dict.inputs.conditions.cta}
                </LocalizedLink>
                {dict.inputs.conditions.label_ja ? ` ${dict.inputs.conditions.label_ja}` : "."}
              </span>
            </label>
            {errors.terms && <div className="text-red-600"><p>{dict.inputs.conditions.requiredError}</p></div>}
          </motion.div>

          <TurnstileWidget 
            ref={captchaRef} 
            locale={locale} 
            error={errors.captcha ? dict.inputs.captcha.requiredError : undefined} 
          />

          <div>{response?.success === true && renderServerResponse()}</div>

          <motion.div initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} className="mt-4">
            <div className="flex gap-4 flex-wrap items-center">
              <button type="submit" disabled={isLoading} aria-busy={isLoading} className="cursor-pointer px-6 py-4 text-lg flex items-center justify-center gap-2 bg-corporative text-white transition-all hover:bg-white hover:text-black disabled:opacity-60 disabled:cursor-not-allowed">
                {isLoading ? <><Loader2 className="animate-spin" /> {dict.inputs.submit.loading}</> : dict.inputs.submit.placeholder}
              </button>
              <div>{response?.success === false && renderServerResponse()}</div>
            </div>
          </motion.div>

        </form>
      </div>
    </div>
  );
}