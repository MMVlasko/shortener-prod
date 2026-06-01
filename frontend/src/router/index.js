import { createRouter, createWebHistory } from 'vue-router';

import LinkCreator from "@/components/LinkCreator.vue";
import Register from "@/components/Register.vue";
import Login from "@/components/Login.vue";
import Lk from "@/components/Lk.vue";
import EditProfile from "@/components/EditProfile.vue";
import Link from "@/components/Link.vue";

const routes = [
    {
        path: '/',
        name: 'home',
        component: LinkCreator
    },
    {
        path: '/register',
        name: 'register',
        component: Register
    },
    {
        path: '/login',
        name: 'login',
        component: Login
    },
    {
        path: '/lk',
        name: 'lk',
        component: Lk
    },
    {
        path: '/edit-profile',
        name: 'edit-profile',
        component: EditProfile
    },
    {
        path: '/link/:short',
        name: 'link',
        component: Link
    }
];

const router = createRouter({
    history: createWebHistory(),
    routes
});

export default router;