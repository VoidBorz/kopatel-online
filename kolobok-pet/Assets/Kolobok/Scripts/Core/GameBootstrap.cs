using UnityEngine;

namespace Kolobok.Core
{
    /// <summary>
    /// Точка входа: кладётся в пустую сцену одним компонентом.
    /// Сам создаёт свет, камеру, комнату (World/RoomBuilder), питомца, системы и UI.
    /// </summary>
    public class GameBootstrap : MonoBehaviour
    {
        public Data.PetInfo petInfo;

        GameObject _pet;

        void Awake()
        {
            Application.targetFrameRate = 60;

            if (petInfo == null) petInfo = ScriptableObject.CreateInstance<Data.PetInfo>();

            var sunGo = new GameObject("Sun");
            var sun = sunGo.AddComponent<Light>();
            sun.type = LightType.Directional;
            sun.intensity = 1.1f;
            sunGo.transform.rotation = Quaternion.Euler(45f, 30f, 0f);
            var cycle = sunGo.AddComponent<DayNightCycle>();
            cycle.sun = sun;

            var worldGo = new GameObject("World");
            var room = worldGo.AddComponent<World.RoomBuilder>();

            _pet = GameObject.CreatePrimitive(PrimitiveType.Sphere);
            _pet.name = "Kolobok";
            Destroy(_pet.GetComponent<Collider>());
            _pet.transform.position = new Vector3(0f, 0.35f, 0f);

            var needs = _pet.AddComponent<NeedsSystem>();
            var controller = _pet.AddComponent<KolobokController>();
            controller.info = petInfo;
            controller.needs = needs;

            var visual = _pet.AddComponent<KolobokVisual>();
            visual.info = petInfo;
            visual.needs = needs;
            visual.controller = controller;

            var vocabulary = _pet.AddComponent<Learning.Vocabulary>();
            var brain = _pet.AddComponent<KolobokBrain>();
            brain.info = petInfo;
            brain.controller = controller;
            brain.needs = needs;
            brain.vocabulary = vocabulary;
            brain.room = room;

            var chat = _pet.AddComponent<Learning.PetChat>();
            chat.vocabulary = vocabulary;
            chat.brain = brain;
            chat.controller = controller;
            chat.needs = needs;

            var teacher = _pet.AddComponent<Learning.OnlineTeacher>();

            var persistence = _pet.AddComponent<Persistence.BrainPersistence>();
            persistence.controller = controller;
            persistence.needs = needs;
            persistence.vocabulary = vocabulary;
            persistence.chat = chat;
            persistence.room = room;
            persistence.dayNight = cycle;

            var cameraGo = new GameObject("MainCamera");
            var cam = cameraGo.AddComponent<Camera>();
            cameraGo.transform.position = new Vector3(0f, 3.5f, -5.5f);
            cameraGo.transform.rotation = Quaternion.Euler(0f, 0f, 0f);
            cameraGo.tag = "MainCamera";
            cam.clearFlags = CameraClearFlags.Solid;
            cam.backgroundColor = new Color(0.5f, 0.7f, 0.95f);

            var hudGo = new GameObject("HUD");
            var hud = hudGo.AddComponent<UI.NeedsHUD>();
            hud.controller = controller;
            hud.needs = needs;
            hud.chat = chat;
            hud.room = room;
            hud.persistence = persistence;
        }
    }
}
