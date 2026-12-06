const Layout = () => import("@/layout/index.vue");

export default {
  path: "/message",
  name: "Message",
  component: Layout,
  redirect: "/message/index",
  meta: {
    title: "消息中心",
    showLink: false
  },
  children: [
    {
      path: "/message/index",
      name: "MessageIndex",
      component: () => import("@/layout/components/lay-notice/msgPage.vue"),
      meta: {
        title: "消息中心",
        showLink: false
      }
    }
  ]
} satisfies RouteConfigsTable;
