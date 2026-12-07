/**
 * Every topic file and ladder quiz bank, keyed by ID.
 *
 * The Workers runtime has no file system, so content is reached through static
 * imports that the bundler can see. Add one line here for each new file under
 * content/; `npm run content:check` fails if a file and this list disagree.
 *
 *   "chem.general.t01": () => import("@/content/chemistry/general/chem.general.t01.json"),
 */
type Loader = () => Promise<{ default: unknown }>;

export const topicFiles: Record<string, Loader> = {
  "bio.botany.t01": () =>
    import("@/content/biology/botany/bio.botany.t01.json"),
  "bio.botany.t02": () =>
    import("@/content/biology/botany/bio.botany.t02.json"),
  "bio.zoology.t01": () =>
    import("@/content/biology/zoology/bio.zoology.t01.json"),
  "bio.zoology.t02": () =>
    import("@/content/biology/zoology/bio.zoology.t02.json"),
  "bio.zoology.t03": () =>
    import("@/content/biology/zoology/bio.zoology.t03.json"),
  "bio.zoology.t04": () =>
    import("@/content/biology/zoology/bio.zoology.t04.json"),
  "bio.zoology.t05": () =>
    import("@/content/biology/zoology/bio.zoology.t05.json"),
  "bio.zoology.t06": () =>
    import("@/content/biology/zoology/bio.zoology.t06.json"),
  "bio.zoology.t07": () =>
    import("@/content/biology/zoology/bio.zoology.t07.json"),
  "bio.zoology.t08": () =>
    import("@/content/biology/zoology/bio.zoology.t08.json"),
  "bio.zoology.t09": () =>
    import("@/content/biology/zoology/bio.zoology.t09.json"),
  "bio.zoology.t10": () =>
    import("@/content/biology/zoology/bio.zoology.t10.json"),
  "bio.zoology.t11": () =>
    import("@/content/biology/zoology/bio.zoology.t11.json"),
  "bio.zoology.t12": () =>
    import("@/content/biology/zoology/bio.zoology.t12.json"),
  "bio.zoology.t13": () =>
    import("@/content/biology/zoology/bio.zoology.t13.json"),
  "bio.body.t01": () => import("@/content/biology/body/bio.body.t01.json"),
  "bio.body.t02": () => import("@/content/biology/body/bio.body.t02.json"),
  "bio.body.t03": () => import("@/content/biology/body/bio.body.t03.json"),
  "bio.body.t04": () => import("@/content/biology/body/bio.body.t04.json"),
  "bio.body.t05": () => import("@/content/biology/body/bio.body.t05.json"),
  "bio.body.t06": () => import("@/content/biology/body/bio.body.t06.json"),
  "bio.body.t07": () => import("@/content/biology/body/bio.body.t07.json"),
  "bio.body.t08": () => import("@/content/biology/body/bio.body.t08.json"),
  "bio.body.t09": () => import("@/content/biology/body/bio.body.t09.json"),
  "bio.body.t10": () => import("@/content/biology/body/bio.body.t10.json"),
  "bio.body.t11": () => import("@/content/biology/body/bio.body.t11.json"),
  "bio.body.t12": () => import("@/content/biology/body/bio.body.t12.json"),
  "bio.body.t13": () => import("@/content/biology/body/bio.body.t13.json"),
  "bio.body.t14": () => import("@/content/biology/body/bio.body.t14.json"),
  "bio.general.t01": () =>
    import("@/content/biology/general/bio.general.t01.json"),
  "bio.general.t02": () =>
    import("@/content/biology/general/bio.general.t02.json"),
  "bio.general.t03": () =>
    import("@/content/biology/general/bio.general.t03.json"),
  "bio.general.t04": () =>
    import("@/content/biology/general/bio.general.t04.json"),
  "bio.general.t05": () =>
    import("@/content/biology/general/bio.general.t05.json"),
  "bio.general.t06": () =>
    import("@/content/biology/general/bio.general.t06.json"),
  "bio.general.t07": () =>
    import("@/content/biology/general/bio.general.t07.json"),
  "bio.general.t08": () =>
    import("@/content/biology/general/bio.general.t08.json"),
  "bio.general.t09": () =>
    import("@/content/biology/general/bio.general.t09.json"),
  "bio.general.t10": () =>
    import("@/content/biology/general/bio.general.t10.json"),
  "bio.general.t11": () =>
    import("@/content/biology/general/bio.general.t11.json"),
  "bio.general.t12": () =>
    import("@/content/biology/general/bio.general.t12.json"),
  "bio.general.t13": () =>
    import("@/content/biology/general/bio.general.t13.json"),
  "bio.general.t14": () =>
    import("@/content/biology/general/bio.general.t14.json"),
  "bio.general.t15": () =>
    import("@/content/biology/general/bio.general.t15.json"),
  "bio.general.t16": () =>
    import("@/content/biology/general/bio.general.t16.json"),
  "bio.general.t17": () =>
    import("@/content/biology/general/bio.general.t17.json"),
  "bio.general.t18": () =>
    import("@/content/biology/general/bio.general.t18.json"),
  "bio.general.t19": () =>
    import("@/content/biology/general/bio.general.t19.json"),
  "bio.general.t20": () =>
    import("@/content/biology/general/bio.general.t20.json"),
  "bio.general.t21": () =>
    import("@/content/biology/general/bio.general.t21.json"),
  "bio.general.t22": () =>
    import("@/content/biology/general/bio.general.t22.json"),
  "bio.general.t23": () =>
    import("@/content/biology/general/bio.general.t23.json"),
  "bio.general.t24": () =>
    import("@/content/biology/general/bio.general.t24.json"),
  "bio.general.t25": () =>
    import("@/content/biology/general/bio.general.t25.json"),
  "bio.general.t26": () =>
    import("@/content/biology/general/bio.general.t26.json"),
  "bio.general.t27": () =>
    import("@/content/biology/general/bio.general.t27.json"),
  "bio.general.t28": () =>
    import("@/content/biology/general/bio.general.t28.json"),
  "bio.general.t29": () =>
    import("@/content/biology/general/bio.general.t29.json"),
  "bio.general.t30": () =>
    import("@/content/biology/general/bio.general.t30.json"),
  "bio.general.t31": () =>
    import("@/content/biology/general/bio.general.t31.json"),
  "bio.general.t32": () =>
    import("@/content/biology/general/bio.general.t32.json"),
  "bio.general.t33": () =>
    import("@/content/biology/general/bio.general.t33.json"),
  "bio.general.t34": () =>
    import("@/content/biology/general/bio.general.t34.json"),
  "bio.general.t35": () =>
    import("@/content/biology/general/bio.general.t35.json"),
  "bio.general.t36": () =>
    import("@/content/biology/general/bio.general.t36.json"),
  "bio.general.t37": () =>
    import("@/content/biology/general/bio.general.t37.json"),
  "bio.general.t38": () =>
    import("@/content/biology/general/bio.general.t38.json"),
  "bio.general.t39": () =>
    import("@/content/biology/general/bio.general.t39.json"),
  "bio.general.t40": () =>
    import("@/content/biology/general/bio.general.t40.json"),
  "bio.general.t41": () =>
    import("@/content/biology/general/bio.general.t41.json"),
  "bio.general.t42": () =>
    import("@/content/biology/general/bio.general.t42.json"),
  "bio.general.t43": () =>
    import("@/content/biology/general/bio.general.t43.json"),
  "bio.general.t44": () =>
    import("@/content/biology/general/bio.general.t44.json"),
  "bio.general.t45": () =>
    import("@/content/biology/general/bio.general.t45.json"),
  "bio.general.t46": () =>
    import("@/content/biology/general/bio.general.t46.json"),
  "bio.general.t47": () =>
    import("@/content/biology/general/bio.general.t47.json"),
  "bio.general.t48": () =>
    import("@/content/biology/general/bio.general.t48.json"),
  "bio.general.t49": () =>
    import("@/content/biology/general/bio.general.t49.json"),
  "bio.general.t50": () =>
    import("@/content/biology/general/bio.general.t50.json"),
  "bio.general.t51": () =>
    import("@/content/biology/general/bio.general.t51.json"),
  "bio.general.t52": () =>
    import("@/content/biology/general/bio.general.t52.json"),
  "bio.general.t53": () =>
    import("@/content/biology/general/bio.general.t53.json"),
  "bio.general.t54": () =>
    import("@/content/biology/general/bio.general.t54.json"),
  "bio.general.t55": () =>
    import("@/content/biology/general/bio.general.t55.json"),
  "bio.general.t56": () =>
    import("@/content/biology/general/bio.general.t56.json"),
  "bio.general.t57": () =>
    import("@/content/biology/general/bio.general.t57.json"),
  "bio.general.t58": () =>
    import("@/content/biology/general/bio.general.t58.json"),
  "bio.general.t59": () =>
    import("@/content/biology/general/bio.general.t59.json"),
  "chem.general.t01": () =>
    import("@/content/chemistry/general/chem.general.t01.json"),
  "chem.general.t02": () =>
    import("@/content/chemistry/general/chem.general.t02.json"),
  "chem.general.t03": () =>
    import("@/content/chemistry/general/chem.general.t03.json"),
  "chem.general.t04": () =>
    import("@/content/chemistry/general/chem.general.t04.json"),
  "chem.general.t05": () =>
    import("@/content/chemistry/general/chem.general.t05.json"),
  "chem.general.t06": () =>
    import("@/content/chemistry/general/chem.general.t06.json"),
  "chem.general.t07": () =>
    import("@/content/chemistry/general/chem.general.t07.json"),
  "chem.general.t08": () =>
    import("@/content/chemistry/general/chem.general.t08.json"),
  "chem.general.t09": () =>
    import("@/content/chemistry/general/chem.general.t09.json"),
  "chem.general.t10": () =>
    import("@/content/chemistry/general/chem.general.t10.json"),
  "chem.general.t11": () =>
    import("@/content/chemistry/general/chem.general.t11.json"),
  "chem.general.t12": () =>
    import("@/content/chemistry/general/chem.general.t12.json"),
  "chem.inorganic.t13": () =>
    import("@/content/chemistry/inorganic/chem.inorganic.t13.json"),
  "chem.inorganic.t14": () =>
    import("@/content/chemistry/inorganic/chem.inorganic.t14.json"),
  "chem.inorganic.t15": () =>
    import("@/content/chemistry/inorganic/chem.inorganic.t15.json"),
  "chem.inorganic.t16": () =>
    import("@/content/chemistry/inorganic/chem.inorganic.t16.json"),
  "chem.inorganic.t17": () =>
    import("@/content/chemistry/inorganic/chem.inorganic.t17.json"),
  "chem.inorganic.t18": () =>
    import("@/content/chemistry/inorganic/chem.inorganic.t18.json"),
  "chem.inorganic.t19": () =>
    import("@/content/chemistry/inorganic/chem.inorganic.t19.json"),
  "chem.inorganic.t20": () =>
    import("@/content/chemistry/inorganic/chem.inorganic.t20.json"),
  "chem.inorganic.t21": () =>
    import("@/content/chemistry/inorganic/chem.inorganic.t21.json"),
  "chem.inorganic.t22": () =>
    import("@/content/chemistry/inorganic/chem.inorganic.t22.json"),
  "chem.inorganic.t23": () =>
    import("@/content/chemistry/inorganic/chem.inorganic.t23.json"),
  "chem.inorganic.t24": () =>
    import("@/content/chemistry/inorganic/chem.inorganic.t24.json"),
  "chem.inorganic.t25": () =>
    import("@/content/chemistry/inorganic/chem.inorganic.t25.json"),
  "chem.organic.t26": () =>
    import("@/content/chemistry/organic/chem.organic.t26.json"),
  "chem.organic.t27": () =>
    import("@/content/chemistry/organic/chem.organic.t27.json"),
  "chem.organic.t28": () =>
    import("@/content/chemistry/organic/chem.organic.t28.json"),
  "chem.organic.t29": () =>
    import("@/content/chemistry/organic/chem.organic.t29.json"),
  "chem.organic.t30": () =>
    import("@/content/chemistry/organic/chem.organic.t30.json"),
  "chem.organic.t31": () =>
    import("@/content/chemistry/organic/chem.organic.t31.json"),
  "chem.organic.t32": () =>
    import("@/content/chemistry/organic/chem.organic.t32.json"),
  "chem.organic.t33": () =>
    import("@/content/chemistry/organic/chem.organic.t33.json"),
  "chem.organic.t34": () =>
    import("@/content/chemistry/organic/chem.organic.t34.json"),
  "chem.organic.t35": () =>
    import("@/content/chemistry/organic/chem.organic.t35.json"),
  "chem.organic.t36": () =>
    import("@/content/chemistry/organic/chem.organic.t36.json"),
  "chem.organic.t37": () =>
    import("@/content/chemistry/organic/chem.organic.t37.json"),
  "chem.organic.t38": () =>
    import("@/content/chemistry/organic/chem.organic.t38.json"),
  "chem.organic.t39": () =>
    import("@/content/chemistry/organic/chem.organic.t39.json"),
  "chem.organic.t40": () =>
    import("@/content/chemistry/organic/chem.organic.t40.json"),
  "chem.organic.t41": () =>
    import("@/content/chemistry/organic/chem.organic.t41.json"),
};

export const quizBankFiles: Record<string, Loader> = {
  "bio.botany.c01.chapter": () =>
    import("@/content/quizzes/bio.botany.c01.chapter.json"),
  "bio.zoology.c01.pair1": () =>
    import("@/content/quizzes/bio.zoology.c01.pair1.json"),
  "bio.zoology.c01.chapter": () =>
    import("@/content/quizzes/bio.zoology.c01.chapter.json"),
  "bio.zoology.c02.pair1": () =>
    import("@/content/quizzes/bio.zoology.c02.pair1.json"),
  "bio.zoology.c02.chapter": () =>
    import("@/content/quizzes/bio.zoology.c02.chapter.json"),
  "bio.zoology.c03.pair1": () =>
    import("@/content/quizzes/bio.zoology.c03.pair1.json"),
  "bio.zoology.c03.chapter": () =>
    import("@/content/quizzes/bio.zoology.c03.chapter.json"),
  "bio.zoology.c04.pair1": () =>
    import("@/content/quizzes/bio.zoology.c04.pair1.json"),
  "bio.zoology.c04.pair2": () =>
    import("@/content/quizzes/bio.zoology.c04.pair2.json"),
  "bio.zoology.c04.chapter": () =>
    import("@/content/quizzes/bio.zoology.c04.chapter.json"),
  "bio.zoology.exam": () => import("@/content/quizzes/bio.zoology.exam.json"),
  "bio.body.c01.pair1": () =>
    import("@/content/quizzes/bio.body.c01.pair1.json"),
  "bio.body.c01.chapter": () =>
    import("@/content/quizzes/bio.body.c01.chapter.json"),
  "bio.body.c02.pair1": () =>
    import("@/content/quizzes/bio.body.c02.pair1.json"),
  "bio.body.c02.chapter": () =>
    import("@/content/quizzes/bio.body.c02.chapter.json"),
  "bio.body.c03.pair1": () =>
    import("@/content/quizzes/bio.body.c03.pair1.json"),
  "bio.body.c03.chapter": () =>
    import("@/content/quizzes/bio.body.c03.chapter.json"),
  "bio.body.c04.pair1": () =>
    import("@/content/quizzes/bio.body.c04.pair1.json"),
  "bio.body.c04.chapter": () =>
    import("@/content/quizzes/bio.body.c04.chapter.json"),
  "bio.body.c05.chapter": () =>
    import("@/content/quizzes/bio.body.c05.chapter.json"),
  "bio.body.exam": () => import("@/content/quizzes/bio.body.exam.json"),
  "bio.general.c01.pair1": () =>
    import("@/content/quizzes/bio.general.c01.pair1.json"),
  "bio.general.c01.chapter": () =>
    import("@/content/quizzes/bio.general.c01.chapter.json"),
  "bio.general.c02.pair1": () =>
    import("@/content/quizzes/bio.general.c02.pair1.json"),
  "bio.general.c02.chapter": () =>
    import("@/content/quizzes/bio.general.c02.chapter.json"),
  "bio.general.c03.pair1": () =>
    import("@/content/quizzes/bio.general.c03.pair1.json"),
  "bio.general.c03.chapter": () =>
    import("@/content/quizzes/bio.general.c03.chapter.json"),
  "bio.general.c04.pair1": () =>
    import("@/content/quizzes/bio.general.c04.pair1.json"),
  "bio.general.c04.chapter": () =>
    import("@/content/quizzes/bio.general.c04.chapter.json"),
  "bio.general.c05.pair1": () =>
    import("@/content/quizzes/bio.general.c05.pair1.json"),
  "bio.general.c05.chapter": () =>
    import("@/content/quizzes/bio.general.c05.chapter.json"),
  "bio.general.c06.pair1": () =>
    import("@/content/quizzes/bio.general.c06.pair1.json"),
  "bio.general.c06.chapter": () =>
    import("@/content/quizzes/bio.general.c06.chapter.json"),
  "bio.general.c07.pair1": () =>
    import("@/content/quizzes/bio.general.c07.pair1.json"),
  "bio.general.c07.chapter": () =>
    import("@/content/quizzes/bio.general.c07.chapter.json"),
  "bio.general.c08.pair1": () =>
    import("@/content/quizzes/bio.general.c08.pair1.json"),
  "bio.general.c08.chapter": () =>
    import("@/content/quizzes/bio.general.c08.chapter.json"),
  "bio.general.c09.pair1": () =>
    import("@/content/quizzes/bio.general.c09.pair1.json"),
  "bio.general.c09.chapter": () =>
    import("@/content/quizzes/bio.general.c09.chapter.json"),
  "bio.general.c10.pair1": () =>
    import("@/content/quizzes/bio.general.c10.pair1.json"),
  "bio.general.c10.chapter": () =>
    import("@/content/quizzes/bio.general.c10.chapter.json"),
  "bio.general.c11.pair1": () =>
    import("@/content/quizzes/bio.general.c11.pair1.json"),
  "bio.general.c11.chapter": () =>
    import("@/content/quizzes/bio.general.c11.chapter.json"),
  "bio.general.c12.pair1": () =>
    import("@/content/quizzes/bio.general.c12.pair1.json"),
  "bio.general.c12.chapter": () =>
    import("@/content/quizzes/bio.general.c12.chapter.json"),
  "bio.general.c13.pair1": () =>
    import("@/content/quizzes/bio.general.c13.pair1.json"),
  "bio.general.c13.chapter": () =>
    import("@/content/quizzes/bio.general.c13.chapter.json"),
  "bio.general.c14.pair1": () =>
    import("@/content/quizzes/bio.general.c14.pair1.json"),
  "bio.general.c14.chapter": () =>
    import("@/content/quizzes/bio.general.c14.chapter.json"),
  "bio.general.c15.pair1": () =>
    import("@/content/quizzes/bio.general.c15.pair1.json"),
  "bio.general.c15.chapter": () =>
    import("@/content/quizzes/bio.general.c15.chapter.json"),
  "bio.general.c16.pair1": () =>
    import("@/content/quizzes/bio.general.c16.pair1.json"),
  "bio.general.c16.chapter": () =>
    import("@/content/quizzes/bio.general.c16.chapter.json"),
  "bio.general.c17.pair1": () =>
    import("@/content/quizzes/bio.general.c17.pair1.json"),
  "bio.general.c17.chapter": () =>
    import("@/content/quizzes/bio.general.c17.chapter.json"),
  "bio.general.c18.pair1": () =>
    import("@/content/quizzes/bio.general.c18.pair1.json"),
  "bio.general.c18.chapter": () =>
    import("@/content/quizzes/bio.general.c18.chapter.json"),
  "bio.general.c19.pair1": () =>
    import("@/content/quizzes/bio.general.c19.pair1.json"),
  "bio.general.c19.chapter": () =>
    import("@/content/quizzes/bio.general.c19.chapter.json"),
  "bio.general.c20.chapter": () =>
    import("@/content/quizzes/bio.general.c20.chapter.json"),
  "bio.general.exam": () => import("@/content/quizzes/bio.general.exam.json"),
  "chem.general.c01.pair1": () =>
    import("@/content/quizzes/chem.general.c01.pair1.json"),
  "chem.general.c01.chapter": () =>
    import("@/content/quizzes/chem.general.c01.chapter.json"),
  "chem.general.c02.pair1": () =>
    import("@/content/quizzes/chem.general.c02.pair1.json"),
  "chem.general.c02.chapter": () =>
    import("@/content/quizzes/chem.general.c02.chapter.json"),
  "chem.general.c03.pair1": () =>
    import("@/content/quizzes/chem.general.c03.pair1.json"),
  "chem.general.c03.chapter": () =>
    import("@/content/quizzes/chem.general.c03.chapter.json"),
  "chem.general.c04.pair1": () =>
    import("@/content/quizzes/chem.general.c04.pair1.json"),
  "chem.general.c04.chapter": () =>
    import("@/content/quizzes/chem.general.c04.chapter.json"),
  "chem.general.exam": () => import("@/content/quizzes/chem.general.exam.json"),
  "chem.inorganic.c01.pair1": () =>
    import("@/content/quizzes/chem.inorganic.c01.pair1.json"),
  "chem.inorganic.c01.chapter": () =>
    import("@/content/quizzes/chem.inorganic.c01.chapter.json"),
  "chem.inorganic.c02.pair1": () =>
    import("@/content/quizzes/chem.inorganic.c02.pair1.json"),
  "chem.inorganic.c02.chapter": () =>
    import("@/content/quizzes/chem.inorganic.c02.chapter.json"),
  "chem.inorganic.c03.pair1": () =>
    import("@/content/quizzes/chem.inorganic.c03.pair1.json"),
  "chem.inorganic.c03.chapter": () =>
    import("@/content/quizzes/chem.inorganic.c03.chapter.json"),
  "chem.inorganic.c04.pair1": () =>
    import("@/content/quizzes/chem.inorganic.c04.pair1.json"),
  "chem.inorganic.c04.pair2": () =>
    import("@/content/quizzes/chem.inorganic.c04.pair2.json"),
  "chem.inorganic.c04.chapter": () =>
    import("@/content/quizzes/chem.inorganic.c04.chapter.json"),
  "chem.inorganic.exam": () =>
    import("@/content/quizzes/chem.inorganic.exam.json"),
  "chem.organic.c01.pair1": () =>
    import("@/content/quizzes/chem.organic.c01.pair1.json"),
  "chem.organic.c01.chapter": () =>
    import("@/content/quizzes/chem.organic.c01.chapter.json"),
  "chem.organic.c02.pair1": () =>
    import("@/content/quizzes/chem.organic.c02.pair1.json"),
  "chem.organic.c02.chapter": () =>
    import("@/content/quizzes/chem.organic.c02.chapter.json"),
  "chem.organic.c03.pair1": () =>
    import("@/content/quizzes/chem.organic.c03.pair1.json"),
  "chem.organic.c03.chapter": () =>
    import("@/content/quizzes/chem.organic.c03.chapter.json"),
  "chem.organic.c04.pair1": () =>
    import("@/content/quizzes/chem.organic.c04.pair1.json"),
  "chem.organic.c04.chapter": () =>
    import("@/content/quizzes/chem.organic.c04.chapter.json"),
  "chem.organic.c05.pair1": () =>
    import("@/content/quizzes/chem.organic.c05.pair1.json"),
  "chem.organic.c05.pair2": () =>
    import("@/content/quizzes/chem.organic.c05.pair2.json"),
  "chem.organic.c05.chapter": () =>
    import("@/content/quizzes/chem.organic.c05.chapter.json"),
  "chem.organic.exam": () => import("@/content/quizzes/chem.organic.exam.json"),
};
