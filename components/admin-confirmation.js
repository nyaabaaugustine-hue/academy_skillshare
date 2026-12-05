"use client";

import { useEffect } from "react";

export default function AdminConfirmation() {
  useEffect(() => {
    const forms = Array.from(document.querySelectorAll("form[data-confirm]"));
    const handlers = forms.map((form) => {
      const handler = (event) => {
        const message = form.getAttribute("data-confirm") || "Are you sure?";
        if (!window.confirm(message)) event.preventDefault();
      };
      form.addEventListener("submit", handler);
      return { form, handler };
    });
    return () => handlers.forEach(({ form, handler }) => form.removeEventListener("submit", handler));
  }, []);

  return null;
}
