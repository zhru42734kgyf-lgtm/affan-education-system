import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { StudentForm } from "./student-form";

describe("StudentForm", () => {
  it("requires a valid name, guardian and admission number before saving", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(<StudentForm nextRoll={1} onSave={onSave} onCancel={vi.fn()} />);

    await user.click(
      screen.getByRole("button", { name: "Student add karein" }),
    );

    expect(await screen.findByText("Student ka naam likhein.")).toBeVisible();
    expect(screen.getByText("Guardian ka naam likhein.")).toBeVisible();
    expect(screen.getByText("Admission number likhein.")).toBeVisible();
    expect(onSave).not.toHaveBeenCalled();
  });

  it("shows database errors and keeps entered values available for retry", async () => {
    const user = userEvent.setup();
    const onSave = vi
      .fn()
      .mockRejectedValue(new Error("Admission number already exists"));
    render(<StudentForm nextRoll={7} onSave={onSave} onCancel={vi.fn()} />);

    await user.type(screen.getByLabelText(/Student ka naam/), "Amina Rahman");
    await user.type(screen.getByLabelText(/Guardian ka naam/), "Asif Rahman");
    await user.type(screen.getByLabelText(/Admission number/), "AES-222");
    await user.click(
      screen.getByRole("button", { name: "Student add karein" }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Admission number already exists",
    );
    expect(screen.getByLabelText(/Student ka naam/)).toHaveValue(
      "Amina Rahman",
    );
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Amina Rahman",
        guardianName: "Asif Rahman",
        admissionNo: "AES-222",
        roll: 7,
      }),
    );
  });
});
