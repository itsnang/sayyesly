import { describe, expect, mock, test } from "bun:test";
import { Children, isValidElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  PhotoboothExperience,
  type BoothDateContext,
} from "@/features/photobooth/components/photobooth-experience";
import { TrackOnMount } from "@/lib/analytics/track-on-mount";

mock.module("server-only", () => ({}));

describe("standalone /booth route", () => {
  test("exports indexable public metadata with canonical /booth and Open Graph fields", async () => {
    const { metadata } = await import("./page");

    expect(metadata.title).toBe("Cozy Café Photobooth");
    expect(typeof metadata.description).toBe("string");
    expect(metadata.description!.length).toBeGreaterThan(20);
    expect(metadata.alternates?.canonical).toBe("/booth");
    expect(metadata.robots).toBeUndefined();
    expect(metadata.openGraph).toMatchObject({
      type: "website",
      siteName: "sayyesly",
      url: "/booth",
      title: "Cozy Café Photobooth · sayyesly",
      description: metadata.description,
    });
    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      title: "Cozy Café Photobooth · sayyesly",
      description: metadata.description,
    });
  });

  test("renders PhotoboothExperience without dateContext and tracks booth_opened on mount", async () => {
    const { default: BoothPage } = await import("./page");
    const tree = BoothPage();

    expect(isValidElement<{ children?: React.ReactNode }>(tree)).toBe(true);
    const children = isValidElement<{ children?: React.ReactNode }>(tree)
      ? Children.toArray(tree.props.children)
      : [];

    const experienceEl = children.find(
      (child) => isValidElement(child) && child.type === PhotoboothExperience,
    );
    const trackerEl = children.find((child) => isValidElement(child) && child.type === TrackOnMount);

    expect(isValidElement<{ dateContext?: BoothDateContext }>(experienceEl)).toBe(true);
    if (isValidElement<{ dateContext?: BoothDateContext }>(experienceEl)) {
      expect(experienceEl.props.dateContext).toBeUndefined();
    }

    expect(isValidElement<{ event?: string }>(trackerEl)).toBe(true);
    if (isValidElement<{ event?: string }>(trackerEl)) {
      expect(trackerEl.props.event).toBe("booth_opened");
    }

    const html = renderToStaticMarkup(<BoothPage />);
    expect(html).toContain("Café Photobooth");
    expect(html).toContain('href="/"');
    expect(html).not.toContain("Back to our invite");
  });
});
