import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { ar } from "../i18n/ar";
import { LANGUAGE_STORAGE_KEY } from "../i18n/language";
import { accountInfo, currentAssignment, endpoint, problem, setCsrfCookie } from "../test/mocks";
import { renderApp } from "../test/renderApp";
import { server } from "../test/server";

const ME = endpoint("/api/v1/auth/me");
const REFRESH = endpoint("/api/v1/auth/refresh");
const LOGIN = endpoint("/api/v1/auth/login");
const CURRENT = endpoint("/api/v1/documenter-assignment/current");

function signedOut() {
  server.use(
    http.get(ME, () => problem(401, "Inloggning krävs.")),
    http.post(REFRESH, () => problem(401, "Förnyelsen gäller inte längre.")),
  );
}

describe("språkväxeln", () => {
  it("byter inloggningen till arabiska, höger-till-vänster, och sparar valet", async () => {
    signedOut();
    renderApp("/login");

    const svenska = await screen.findByRole("button", { name: "Svenska" });
    expect(svenska).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement).toHaveAttribute("dir", "ltr");

    await userEvent.click(screen.getByRole("button", { name: "العربية" }));

    expect(await screen.findByRole("heading", { name: "تسجيل الدخول" })).toBeInTheDocument();
    expect(screen.getByLabelText("اسم المستخدم")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "العربية" })).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement).toHaveAttribute("dir", "rtl");
    expect(document.documentElement).toHaveAttribute("lang", "ar");
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe("ar");
  });

  it("minns arabiska vid nästa start och visar menyn på arabiska", async () => {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, "ar");
    server.use(
      http.get(ME, () => HttpResponse.json(accountInfo({ role: "ADMIN", holderName: "Test Testsson" }))),
      http.get(CURRENT, () => HttpResponse.json(currentAssignment())),
    );

    renderApp("/");

    const menu = within(await screen.findByRole("navigation", { name: "القائمة الرئيسية" }));
    expect(menu.getByRole("link", { name: "نظرة عامة" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("heading", { level: 1, name: "نظرة عامة" })).toBeInTheDocument();
    expect(screen.getByText("المسؤول")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "تسجيل الخروج" })).toBeInTheDocument();
    expect(document.documentElement).toHaveAttribute("dir", "rtl");
  });

  it("går tillbaka till svenska", async () => {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, "ar");
    signedOut();
    renderApp("/login");

    await userEvent.click(await screen.findByRole("button", { name: "Svenska" }));

    expect(await screen.findByRole("heading", { name: "Inloggning" })).toBeInTheDocument();
    expect(document.documentElement).toHaveAttribute("dir", "ltr");
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe("sv");
  });

  it("visar ett misslyckat inloggningsförsök på arabiska, inte backendens svenska text", async () => {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, "ar");
    setCsrfCookie("csrf-token");
    signedOut();
    server.use(http.post(LOGIN, () => problem(401, "Fel användarnamn eller lösenord.")));
    renderApp("/login");

    await userEvent.type(await screen.findByLabelText("اسم المستخدم"), "admin");
    await userEvent.type(screen.getByLabelText("كلمة المرور"), "fel-losenord");
    await userEvent.click(screen.getByRole("button", { name: "دخول" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(ar["error.unauthorized"]);
  });

  it("använder svenska när det sparade värdet inte är ett språk appen har", async () => {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, "en");
    signedOut();
    renderApp("/login");

    expect(await screen.findByRole("heading", { name: "Inloggning" })).toBeInTheDocument();
  });
});
