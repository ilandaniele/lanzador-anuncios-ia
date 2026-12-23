import type { metaAssetsText } from "../meta-assets";
import type { Translated } from "../../shape";

export const metaAssetsTextEn: Translated<typeof metaAssetsText> = {
  pageContent: {
    title: "Page content",
    pageLabel: "Page",
    refresh: "Refresh content",
    pictureAlt: "Profile picture of {name}",
    followers: "Followers: {count}",
    followersUnknown: "Followers not available",
    pageId: "Page ID",
    recentPosts: "Recent posts",
    noPosts: "This Page has no recent posts.",
    noText: "Post without text",
    postImageAlt: "Image from a post by {name}",
    viewOnFacebook: "View on Facebook",
  },
  business: {
    title: "Business portfolio",
    label: "Business portfolio",
    all: "All portfolios",
    empty: "This portfolio has no Pages or ad accounts.",
    notInApp: "Not in the app yet",
    notInAppHint:
      "These portfolio assets are not in Lanzador. Press Refresh assets on the connection to bring them in.",
    savedOne: "You updated 1 asset in the {business} portfolio.",
    savedMany: "You updated {count} assets in the {business} portfolio.",
  },
};
