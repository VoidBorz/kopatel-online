using System.Collections.Generic;
using UnityEngine;

namespace Kolobok.World
{
    /// <summary>
    /// Динамически строит комнату 6×6 м: пол, стены, окно, мебель и ферму из примитивов.
    /// Вешается на пустой GameObject «World» в сцене (или создаётся GameBootstrap).
    /// </summary>
    public class RoomBuilder : MonoBehaviour
    {
        public const float RoomSize = 6f;
        public const float WallHeight = 2.8f;

        [Header("Материалы (необязательно; иначе простые цвета)")]
        public Material floorMaterial;
        public Material wallMaterial;

        public Bowl Bowl { get; private set; }
        public WaterDispenser Water { get; private set; }
        public SimpleCooker Cooker { get; private set; }
        public Inventory Inventory { get; private set; }
        public Farm.FarmPlot[] Plots { get; private set; }
        public Transform BedSpot { get; private set; }
        public Transform Bathtub { get; private set; }
        public Transform Toy { get; private set; }

        public Dictionary<Interactable.Kind, Transform> Interactables { get; } =
            new Dictionary<Interactable.Kind, Transform>();

        void Awake() => Build();

        [ContextMenu("Build Room")]
        public void Build()
        {
            if (Bowl != null) return;
            BuildShell();
            BuildFurniture();
            BuildFarm();
        }

        Transform Prim(string name, Vector3 pos, Vector3 scale, Color color, Transform parent = null)
        {
            var go = GameObject.CreatePrimitive(PrimitiveType.Cube);
            go.name = name;
            go.transform.SetParent(parent != null ? parent : transform, false);
            go.transform.localPosition = pos;
            go.transform.localScale = scale;
            var r = go.GetComponent<Renderer>();
            var m = new Material(Shader.Find("Standard")) { color = color };
            if (name == "Floor") m = floorMaterial != null ? floorMaterial : m;
            if (name.StartsWith("Wall")) m = wallMaterial != null ? wallMaterial : m;
            r.sharedMaterial = m;
            return go.transform;
        }

        void BuildShell()
        {
            float s = RoomSize, h = WallHeight;
            Prim("Floor", new Vector3(0, 0, 0), new Vector3(s, 0.1f, s), new Color(0.9f, 0.82f, 0.65f));
            Prim("Wall_North", new Vector3(0, h / 2, s / 2), new Vector3(s, h, 0.1f), new Color(0.75f, 0.85f, 0.95f));
            Prim("Wall_South", new Vector3(0, h / 2, -s / 2), new Vector3(s, h, 0.1f), new Color(0.75f, 0.85f, 0.95f));
            Prim("Wall_East", new Vector3(s / 2, h / 2, 0), new Vector3(0.1f, h, s), new Color(0.75f, 0.85f, 0.95f));
            Prim("Wall_West", new Vector3(-s / 2, h / 2, 0), new Vector3(0.1f, h, s), new Color(0.75f, 0.85f, 0.95f));

            var window = Prim("Window", new Vector3(1.5f, 1.5f, s / 2 - 0.06f), new Vector3(1.4f, 1.0f, 0.02f),
                new Color(0.6f, 0.8f, 1f, 0.6f));
            var winMat = window.gameObject.GetComponent<Renderer>().material;
            winMat.SetFloat("_Mode", 3f);
            winMat.renderQueue = 3000;
        }

        void BuildFurniture()
        {
            Inventory = new GameObject("Inventory").AddComponent<Inventory>();
            Inventory.transform.SetParent(transform, false);

            Bowl = MakeBowl(new Vector3(-2f, 0.15f, 1.5f));
            Water = MakeWater(new Vector3(-2f, 0.15f, 0.6f));
            Cooker = MakeKitchen(new Vector3(2.2f, 0.5f, 1.8f));
            BedSpot = MakeBed(new Vector3(2f, 0.2f, -2f));
            Bathtub = MakeBathtub(new Vector3(-2.2f, 0.3f, -2f));
            Toy = MakeToy(new Vector3(0f, 0.15f, -1.5f));
        }

        Bowl MakeBowl(Vector3 pos)
        {
            var go = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
            go.name = "Bowl";
            go.transform.SetParent(transform, false);
            go.transform.localPosition = pos;
            go.transform.localScale = new Vector3(0.5f, 0.15f, 0.5f);
            go.GetComponent<Renderer>().material = Mat(new Color(0.9f, 0.5f, 0.2f));

            var fill = GameObject.CreatePrimitive(PrimitiveType.Sphere);
            fill.name = "Fill";
            fill.transform.SetParent(go.transform, false);
            fill.transform.localPosition = new Vector3(0, 0.4f, 0);
            fill.transform.localScale = new Vector3(0.9f, 0.3f, 0.9f);
            fill.GetComponent<Renderer>().material = Mat(new Color(0.8f, 0.6f, 0.3f));

            var inter = go.AddComponent<Interactable>();
            inter.kind = Interactable.Kind.Bowl;
            Interactables[Interactable.Kind.Bowl] = go.transform;
            var bowl = go.AddComponent<Bowl>();
            bowl.AddPortions(2f, null);
            return bowl;
        }

        WaterDispenser MakeWater(Vector3 pos)
        {
            var go = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
            go.name = "WaterBowl";
            go.transform.SetParent(transform, false);
            go.transform.localPosition = pos;
            go.transform.localScale = new Vector3(0.45f, 0.12f, 0.45f);
            go.GetComponent<Renderer>().material = Mat(new Color(0.4f, 0.7f, 1f));
            var inter = go.AddComponent<Interactable>();
            inter.kind = Interactable.Kind.Water;
            Interactables[Interactable.Kind.Water] = go.transform;
            return go.AddComponent<WaterDispenser>();
        }

        SimpleCooker MakeKitchen(Vector3 pos)
        {
            var table = Prim("KitchenTable", pos, new Vector3(1.2f, 1.0f, 0.8f), new Color(0.6f, 0.45f, 0.3f));
            Prim("Stove", pos + new Vector3(0, 0.55f, 0), new Vector3(0.6f, 0.1f, 0.6f), new Color(0.25f, 0.25f, 0.3f), table);
            var inter = table.gameObject.AddComponent<Interactable>();
            inter.kind = Interactable.Kind.Cooker;
            Interactables[Interactable.Kind.Cooker] = table;

            var cooker = table.gameObject.AddComponent<SimpleCooker>();
            cooker.bowl = Bowl;
            cooker.inventory = Inventory;
            if (cooker.recipes == null || cooker.recipes.Length == 0)
            {
                var kasha = ScriptableObject.CreateInstance<Data.FoodInfo>();
                kasha.displayName = "Каша";
                kasha.hungerRestore = 0.4f;
                kasha.cookSeconds = 6f;
                cooker.recipes = new[] { kasha };
            }
            return cooker;
        }

        Transform MakeBed(Vector3 pos)
        {
            var bed = Prim("Bed", pos, new Vector3(0.9f, 0.3f, 1.3f), new Color(0.85f, 0.5f, 0.55f));
            Prim("Pillow", new Vector3(0, 0.2f, -0.4f), new Vector3(0.7f, 0.15f, 0.35f), new Color(1f, 1f, 1f), bed);
            var inter = bed.gameObject.AddComponent<Interactable>();
            inter.kind = Interactable.Kind.Bed;
            Interactables[Interactable.Kind.Bed] = bed;
            return bed;
        }

        Transform MakeBathtub(Vector3 pos)
        {
            var tub = Prim("Bathtub", pos, new Vector3(1.1f, 0.5f, 0.7f), new Color(0.8f, 0.95f, 1f));
            var inter = tub.gameObject.AddComponent<Interactable>();
            inter.kind = Interactable.Kind.Bathtub;
            Interactables[Interactable.Kind.Bathtub] = tub;
            return tub;
        }

        Transform MakeToy(Vector3 pos)
        {
            var ball = GameObject.CreatePrimitive(PrimitiveType.Sphere);
            ball.name = "ToyBall";
            ball.transform.SetParent(transform, false);
            ball.transform.localPosition = pos;
            ball.transform.localScale = Vector3.one * 0.3f;
            ball.GetComponent<Renderer>().material = Mat(new Color(0.95f, 0.3f, 0.35f));
            var inter = ball.AddComponent<Interactable>();
            inter.kind = Interactable.Kind.Toy;
            Interactables[Interactable.Kind.Toy] = ball.transform;
            return ball.transform;
        }

        void BuildFarm()
        {
            var farmRoot = new GameObject("Farm");
            farmRoot.transform.SetParent(transform, false);
            farmRoot.transform.localPosition = new Vector3(0.5f, 0f, 1.8f);
            var plots = new List<Farm.FarmPlot>();
            for (int i = 0; i < 4; i++)
            {
                var plotGo = new GameObject("Plot_" + i);
                plotGo.transform.SetParent(farmRoot.transform, false);
                plotGo.transform.localPosition = new Vector3(i % 2 * 1.1f, 0f, i / 2 * 1.1f);

                var soil = GameObject.CreatePrimitive(PrimitiveType.Cube);
                soil.name = "Soil";
                soil.transform.SetParent(plotGo.transform, false);
                soil.transform.localPosition = new Vector3(0, 0.05f, 0);
                soil.transform.localScale = new Vector3(1f, 0.1f, 1f);
                soil.GetComponent<Renderer>().material = Mat(new Color(0.4f, 0.28f, 0.18f));

                var plot = plotGo.AddComponent<Farm.FarmPlot>();
                plot.inventory = Inventory;
                if (plot.availableSeeds == null || plot.availableSeeds.Length == 0)
                {
                    var greens = ScriptableObject.CreateInstance<Data.PlantInfo>();
                    greens.displayName = "Зелень";
                    greens.growHours = 4f;
                    greens.watersNeeded = 2;
                    greens.yieldAmount = 3;
                    plot.availableSeeds = new[] { greens };
                }
                var inter = plotGo.AddComponent<Interactable>();
                inter.kind = Interactable.Kind.Farm;
                plots.Add(plot);
            }
            Plots = plots.ToArray();
            Interactables[Interactable.Kind.Farm] = farmRoot.transform;
        }

        Material Mat(Color c)
        {
            var shader = Shader.Find("Standard");
            return new Material(shader ? shader : Shader.Find("Sprites/Default")) { color = c };
        }
    }
}
