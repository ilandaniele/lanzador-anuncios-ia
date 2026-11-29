import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AlertGrade, GRADES } from "../../src/web/components/AlertGrade";
import { HBar } from "../../src/web/components/HBar";

afterEach(cleanup);

const LABELS = {
  ok: "Escalar",
  watch: "Vigilar",
  warn: "Pausar pronto",
  severe: "Pausar ya",
};

describe("AlertGrade", () => {
  it.each(GRADES)("renders grade %s with its label", (grade) => {
    render(<AlertGrade grade={grade} />);

    const chip = screen.getByText(LABELS[grade]);
    expect(chip.getAttribute("data-grade")).toBe(grade);
    expect(chip.className).toContain(`border-grade-${grade}`);
    expect(chip.className).toContain(`text-grade-${grade}-ink`);
  });

  it("prefers an explicit label", () => {
    render(<AlertGrade grade="severe" label="Cuenta caída" />);

    expect(screen.getByText("Cuenta caída").getAttribute("data-grade")).toBe(
      "severe",
    );
  });
});

describe("HBar", () => {
  it("sizes the bar exactly proportional to value over max", () => {
    render(<HBar value={25} max={200} label="Gasto" />);

    const bar = screen.getByRole("img", { name: "Gasto" });
    expect((bar.firstChild as HTMLElement).style.width).toBe("12.5%");
  });

  it("has zero width when max is 0", () => {
    render(<HBar value={10} max={0} label="Gasto" />);

    const bar = screen.getByRole("img", { name: "Gasto" });
    expect((bar.firstChild as HTMLElement).style.width).toBe("0%");
  });

  it("never draws a negative width", () => {
    render(<HBar value={-5} max={10} label="Gasto" />);

    const bar = screen.getByRole("img", { name: "Gasto" });
    expect((bar.firstChild as HTMLElement).style.width).toBe("0%");
  });
});
