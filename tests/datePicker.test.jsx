import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { DatePicker } from "../src/components/DatePicker";
import { monthDays } from "../src/lib/calendar";

describe("monthDays", () => {
  it("starts the month on the right weekday", () => {
    // 1 February 2027 is a Monday; 1 January 2027 is a Friday.
    expect(monthDays(2027, 1)[0]).toBe("2027-02-01");
    expect(monthDays(2027, 0).slice(0, 5)).toEqual([null, null, null, null, "2027-01-01"]);
    expect(monthDays(2027, 1).filter(Boolean)).toHaveLength(28);
  });
});

describe("DatePicker", () => {
  const open = (props = {}) => {
    const onChange = vi.fn();
    render(
      <DatePicker id="d" value="" onChange={onChange} min="2027-02-10" booked={["2027-02-20"]} {...props} />,
    );
    fireEvent.click(screen.getByRole("button", { name: /choose a date/i }));
    return onChange;
  };

  it("greys out booked and past days so they cannot be picked", () => {
    const onChange = open();
    const booked = screen.getByRole("button", { name: /20 Feb 2027, already booked/ });
    expect(booked).toBeDisabled();
    fireEvent.click(booked);
    expect(screen.getByRole("button", { name: "Tue, 9 Feb 2027" })).toBeDisabled();
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByText("Already booked")).toBeInTheDocument();
  });

  it("picks a free day and closes", () => {
    const onChange = open();
    fireEvent.click(screen.getByRole("button", { name: /21 Feb 2027/ }));
    expect(onChange).toHaveBeenCalledWith("2027-02-21");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("does not go back before the first allowed month", () => {
    open();
    expect(screen.getByRole("button", { name: "Previous month" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByText("March 2027")).toBeInTheDocument();
  });
});
