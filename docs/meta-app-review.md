# Meta App Review: textos por permiso

App: Lanzador Anuncios IA (1483234463762919). Producción: https://lanzador.ilandaniele.workers.dev

Los textos van en inglés (los revisores de Meta lo prefieren). Pegar cada bloque en "Tell us how your app uses this permission". Cada permiso necesita su screencast: seguir los pasos de "Screencast".

Reglas del video (motivo del rechazo anterior): grabación real y no capturas, interfaz en inglés (`?lang=en` o el selector de idioma del login y de Account), login de Meta completo con los permisos a la vista, subtítulos en inglés y una frase por cada botón importante.

## App overview (campo general / "App details")

Lanzador Anuncios IA is a B2B tool for agencies and businesses that run Meta Ads. A user signs in with an email magic link, connects their Meta account through Facebook Login for Business, and picks the ad account, Page, Instagram account and pixel they want to work with. They upload creatives, write or generate ad copy, and launch campaigns. Every campaign, ad set and ad is created PAUSED: nothing is published or spends money until the user explicitly activates it inside our app. The app then reads performance metrics so the user can monitor results and decide what to scale or pause. All actions are taken only on assets the user owns or manages and explicitly selected.

## ads_management

**How we use it**
We use ads_management to create and manage ads on the ad accounts the user selects. When the user launches from our launcher, we upload the image or video to the ad account (/adimages, /advideos), create the ad creative (/adcreatives), and create the campaign, ad set and ads (/campaigns, /adsets, /ads), always with status PAUSED. Later the user can activate, pause or change the daily budget of those campaigns from our dashboard, and we write only that change. We never activate anything without an explicit click and confirmation by the user.

**Value for the user**
It turns a manual, error-prone process in Ads Manager (many campaigns, ad sets and ads with the same settings) into one guided flow with a review step, while the user keeps full control because everything starts paused.

**Screencast**
1. Log in to the app in English, connect Meta and open Launcher.
2. Choose ad account, Page and pixel; choose the structure (new CBO campaign).
3. Pick the product and copy, add a creative, set budget and country.
4. Simulate, then launch paused and confirm in the dialog that says the status on creation is Paused.
5. Show the progress screen until it reports success, then the new campaign in the app's campaign list and in Ads Manager with status Off.

## ads_read

**How we use it**
We use ads_read to read the user's ad accounts (name, currency, timezone, status), their pixels, existing campaigns and ads, and insights (spend, results, CPA, ROAS) via /insights. After a launch we read back the created objects to verify they match what the user configured (paused status, budget, countries, pixel, event, link). Metrics are shown in our Metrics and Today screens and are used by the optional autopilot to suggest pausing or scaling, which the user must approve.

**Value for the user**
One place to see what each campaign is spending and returning, and an automatic check that every launch was created exactly as reviewed.

**Screencast**
1. Open Settings > Connections and show the connected ad account read from Meta.
2. Open Metrics for that same ad account, press refresh and show the figures load live.
3. Open the launch in History and show the verification checks (campaign paused, budget matches, pixel, event).

## business_management

**How we use it**
Agencies manage client ad accounts and Pages through a business portfolio. After Facebook Login for Business, the user chooses one of their business portfolios in our app (me/businesses). We then read the ad accounts and Pages that portfolio owns or manages for clients ({business-id}/owned_ad_accounts, client_ad_accounts, owned_pages, client_pages), and the user decides which of those assets are enabled for their workspace. Only enabled assets can be used to launch ads or read metrics. We do not create businesses, add users or change business settings in Meta.

**Value for the user**
Agency users manage, per client portfolio, which assets their team can work with in our app, instead of sorting through every asset they can access.

**Screencast**
1. Click Connect Meta, go through Facebook Login for Business and choose the business and assets.
2. In Settings > Connections, choose the business portfolio: its ad accounts and Pages load from Meta.
3. Enable an ad account and a Page of that portfolio and save. Show the success message that names the portfolio.
4. Open Launcher and show that the enabled ad account is available.

## pages_show_list

**How we use it**
We call me/accounts to list the Facebook Pages the user manages, so they can choose which Page will be the identity of their ads. We store only the Page id and name.

**Value for the user**
The user picks the advertising Page from a list instead of typing ids.

**Screencast**
1. Open Launcher, step Account and pixel.
2. Open the Page selector and show the Pages listed from the user's account; select one.

## pages_read_engagement

**How we use it**
The user chooses one of their Pages and our app shows its identity (name, picture, follower count) and its recent posts with text, photo and date ({page-id} and {page-id}/posts). This lets the user confirm they are advertising with the right Page and see its published content before launching. We also read the posts used by existing ads (effective_object_story_id), so a proven post can be reused in a new ad. Page content is read on demand and is not stored. We do not read comments, messages or personal data of followers; we only show the total number of followers.

**Value for the user**
The user sees the real Page and content behind their ads, avoids launching from the wrong Page, and can relaunch proven posts keeping their social proof.

**Screencast**
1. Open Settings > Connections, section Page content, and choose a Page.
2. Show the Page picture, name, follower count and recent posts with their photos loading.
3. Open the same Page on Facebook and show that the content matches.

## pages_manage_ads

**How we use it**
The ad creatives we create use the user's selected Page as the identity (object_story_spec.page_id). Meta requires pages_manage_ads for an app to create ads on behalf of a Page. We use it only when the user launches from our launcher, and ads are created paused.

**Value for the user**
Ads are published under the brand's own Page.

**Screencast**
Same flow as ads_management: select the Page in step Account and pixel, launch paused, then show in Ads Manager that the ad identity is that Page.

## instagram_basic

**How we use it**
We read the Instagram business account linked to the selected Page (instagram_business_account{id,username}) so the user can choose it as the Instagram identity of their ads, and we set that id in the creative. We do not read Instagram media, comments or insights.

**Value for the user**
Ads also run on Instagram under the brand's account, chosen from a list.

**Screencast**
1. Open Launcher, step Account and pixel.
2. Show the Instagram account shown for the selected Page and select it.

## Acceso para el revisor (obligatorio)

El login normal es por magic link y `onboarding@resend.dev` solo entrega al dueño de la cuenta Resend. Para el revisor existe `/revisor`: un código secreto entra como un único usuario fijo. Sin configurar responde 404.

Preparar antes de enviar:

1. Elegir un email para el revisor (no el del superadmin), por ejemplo `meta-reviewer@<tu-dominio>`.
2. En Admin, crear una invitación beta para ese email. Si va a usar un workspace con datos, invitarlo también a ese workspace.
3. Poner `REVIEWER_EMAIL` en `vars` de `wrangler.jsonc` (top-level).
4. Generar un código de 32 a 128 caracteres y cargarlo como secreto (nunca en git ni chat). Si `REVIEWER_EMAIL` es igual a `SUPERADMIN_EMAIL`, el acceso queda apagado. Ese email tampoco recibe magic links públicos: solo entra por `/revisor`.
   - `npx wrangler secret put REVIEWER_CODE`
5. `npx wrangler deploy`.
6. Probar `/revisor` con el código.

Al terminar la revisión:

1. `npx wrangler secret delete REVIEWER_CODE`. Eso impide sesiones nuevas.
2. Deshabilitar el usuario revisor. Eso corta sus sesiones abiertas, que si no duran hasta 7 días sin uso (30 como máximo). Admin no tiene botón para esto; el comando cambia datos de producción:
   - `npx wrangler d1 execute DB --remote --command "UPDATE users SET status = 'disabled' WHERE email = '<REVIEWER_EMAIL>'"`
3. Desconectar la cuenta de Meta que haya conectado el revisor.

Texto para "Testing instructions" (pegar el código solo en el formulario de Meta):

> Go to https://lanzador.ilandaniele.workers.dev/revisor?lang=en and enter this access code: <CODE>. You will be signed in as the reviewer user. The app is in English when opened with ?lang=en; you can also change the language on the sign-in page or in Settings > Account. On first sign-in, type any workspace name and create it. Step 2 starts Facebook Login for Business; later you can also connect from Settings > Connections. Then follow the screencast steps. All campaigns are created paused; please do not activate them.

## Nota del screencast

El anuncio falla mientras la app está en modo Development: "Ads creative post was created by an app that is in development mode". La campaña y el conjunto sí se crean pausados. En el video, mostrar esos dos objetos y aclarar en el texto que el anuncio no se puede crear hasta que la app pase a Live.

## Rechazo (solicitud del 2026-11-23, leído el 2026-12-15)

Rechazados los 7 permisos: "La captura de video no coincide con los detalles del caso de uso" (política 1.6). Meta aclara que el caso de uso está permitido.

Para todos: login de Meta completo en el video, interfaz en inglés, subtítulos y explicación de los botones.

| Permiso | Qué pide el revisor | Estado en la app |
|---|---|---|
| `ads_management` | Creación en vivo de campaña, conjunto o anuncio, éxito y el objeto nuevo en la lista | Existe, falta grabarlo |
| `ads_read` | Métricas cargando en vivo para la misma cuenta; vio números estáticos | Existe, hace falta una cuenta con datos |
| `business_management` | Elegir negocio, un paso de gestión de activos de ese negocio y el éxito visible | Publicado y probado sin guardar (2026-12-16): selector "Business portfolio" en Settings > Connections, con sus activos y aviso al guardar. Falta grabarlo |
| `pages_read_engagement` | Elegir página, traer contenido (posts, fotos, seguidores) y mostrarlo con la identidad de la página | Publicado y probado (2026-12-16): "Page content" en Settings > Connections, con foto, nombre, seguidores y posts. Falta grabarlo |
| `pages_show_list`, `pages_manage_ads`, `instagram_basic` | Sin nota propia, solo el motivo general | Falta grabarlo |

La interfaz en inglés (`?lang=en`, `src/web/i18n/en.ts`) está publicada. El video anterior se armó con capturas; el nuevo tiene que ser una grabación real.

### Guion del video

Todo en inglés, con un subtítulo por paso que diga qué hace el botón y qué permiso usa.

1. **Login completo:** abrir `/?lang=en` con la sesión iniciada, Settings > Connections > Reconnect, pasar por todas las pantallas de Meta y volver con "Connected".
2. **`business_management`:** Choose assets, elegir el portfolio en "Business portfolio", mostrar sus cuentas, páginas y píxeles, guardar y mostrar el aviso de éxito.
3. **`pages_show_list` y `pages_read_engagement`:** elegir la página en "Page content", tocar "Refresh content" y mostrar foto, nombre, seguidores y posts.
4. **`ads_read`:** Metrics, elegir la cuenta con datos, cambiar el rango y mostrar los números mientras cargan.
5. **`ads_management`, `pages_manage_ads` e `instagram_basic`:** Launcher, elegir cuenta, página e Instagram, lanzar en pausa, y mostrar la campaña y el conjunto nuevos en la lista. Aclarar lo del anuncio (ver "Nota del screencast").

**Estado al 2026-12-16:** recorrido completo hecho en producción y armado como borrador (4:30, 44 capturas con subtítulos en inglés) en `.claude/handoff/app-review-screencast.mp4`, fuera de git. **No enviarlo a Meta:** está hecho con capturas, igual que el video rechazado. Sirve de guía para la grabación real.

Pendiente para reenviar:

- **Grabación real** de la pantalla siguiendo el borrador.
- **Métricas con datos (`ads_read`):** ninguna de las 7 cuentas habilitadas en Veltra sirve. Ascend Digital e Ilan Daniele responden sin filas. Cuenta testeos, Martin Fernandez, vantum, Kovex 2 y Destapex dan `META_ERROR` (código 200 de Meta, falta de permiso, visto antes de reconectar). Visto en Ads Manager el 2026-12-17: el perfil del dueño solo ve dos cuentas, Ascend Digital (portfolio Veltra) e Ilan Daniele; esas cinco no le aparecen.
- **Instagram (`instagram_basic`):** el Launcher solo ofrece "No Instagram", aunque se dio permiso a una cuenta en el login. La base de producción (leída el 2026-12-16) tiene una sola página, Ascend Digital, y ningún Instagram: Meta no informó uno vinculado a esa página. El permiso se dio a hinchasargentinosenuy, y la página "Hinchas Argentinos en UY" tampoco llegó. Visto en Meta el 2026-12-17: Veltra no tiene ningún Instagram agregado. La página "Hinchas Argentinos en UY" y su Instagram conectado están en otro portfolio, "Hinchas Argentinos en Uy" (id 2851059361914914). El dueño eligió usar @veltra.ai: hay que conectarlo a la página Ascend Digital (login de Instagram del dueño) y después reconectar Meta en la app. El 2026-12-22 todavía no estaba conectado.

Prueba del lanzamiento: campaña "App Review demo" y su conjunto creados en Ascend Digital, vistos apagados en Ads Manager, con $0 gastados. El anuncio falló por el modo Development, como se esperaba.
