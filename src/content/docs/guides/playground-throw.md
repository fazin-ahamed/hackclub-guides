---
title: "Desktop pet: throw the pet"
description: "Measure mouse velocity and use it to throw a Godot desktop pet."
type: guide
authors:
  - name: "Hack Club"
source: "https://github.com/hackclub/playground/blob/main/app/assets/images/blocks/throw/guide.md"
license: none
ysws: playground
topics: ["Games"]
category: "Game engines"
order: 2
languages: ["GDScript"]
difficulty: intermediate
time: "30 minutes"
finish: false
imported: true
changed: improved
---

## Let's throw the pet!

Pets are more fun when you can fling them! There’s no node for this, it’s just a little maths with where the mouse was a moment ago.

![A pet on a Windows desktop. The cursor picks it up, flicks it across the screen and lets go, and "whoosh!" shows above it as it slides away and slows to a stop.](https://cdn.hackclub.com/01a2b4a9-ea3c-72cf-95a8-ac6826a33d4b/result.gif)

I made mine slide away and slowly stop when you let go, but how far your pet flies, and what it does when it lands, is up to you.

This adds to the script from [Build a Desktop Pet in Godot](/guides/playground-godot-pet/). Finish that guide first, so your pet already walks and can be dragged. Run it in its own window on a desktop that lets apps move their windows. [Godot’s window positioning](https://docs.godotengine.org/en/stable/classes/class_displayserver.html#class-displayserver-method-window-set-position) has no effect on native Wayland.

## How fast is the mouse?

Speed is just how far something moved, divided by how long it took. Every frame, Godot tells us how long the last frame took in `delta`, and we can ask where the mouse is with `DisplayServer`.

Keep the mouse’s position from last frame in a variable at the top of your script, and the velocity in another, so it’s still there after you let go. A third variable remembers whether the pet is currently flying. Add these under your dragging variables:

```gdscript
var last_mouse = Vector2()
var velocity = Vector2()
var is_thrown = false
```

Then, while the pet is being dragged, measure the speed. Your `_physics_process` already starts with an `if is_dragging:` block. Replace just that block with the one below, leaving your idle and walk code underneath. Checking the mouse button here catches a release even when the cursor has slipped off the sprite.

```gdscript
func _physics_process(delta: float) -> void:
	if is_dragging and not Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT):
		is_dragging = false
		is_thrown = true

	if is_dragging:
		var mouse_pos = Vector2(DisplayServer.mouse_get_position())
		velocity = (mouse_pos - last_mouse) / delta
		last_mouse = mouse_pos
		var new_win_pos = mouse_pos - drag_offset
		DisplayServer.window_set_position(Vector2i(new_win_pos))
		return
```

`velocity` is a `Vector2`, so it knows which way the mouse went as well as how fast. It’s in pixels per second.

## Start and end the throw

When you grab the pet, `last_mouse` needs to start where the mouse is now. Otherwise the first measurement would be the distance from wherever you let go last time. Grabbing should also catch a flying pet and wake a resting one. The physics loop handles letting go, so this function only handles the press. The last `velocity` you measured is how hard the pet was thrown!

Replace your `_on_area_input` function with this:

```gdscript
func _on_area_input(_viewport, event, _shape_idx):
	if event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT:
		if event.pressed:
			is_dragging = true
			var mouse_pos = Vector2(DisplayServer.mouse_get_position())
			var win_pos = Vector2(DisplayServer.window_get_position())
			drag_offset = mouse_pos - win_pos
			last_mouse = mouse_pos
			velocity = Vector2.ZERO
			is_thrown = false
			is_idling = false
			speed = 300
			animated_sprite.play("Walk")
```

## Keep it moving, but slower

After the drop, move your pet by `velocity * delta` every frame, the same way it already walks. If that was all, it would fly off forever. To slow it down, pull `velocity` a little closer to zero each frame with `lerp`.

Put this block in `_physics_process`, right after the dragging block and before `if is_idling:`. Keep the existing walk code below both blocks.

```gdscript
	if is_thrown:
		var pos = Vector2(DisplayServer.window_get_position())
		pos += velocity * delta
		pos = pos.clamp(Vector2.ZERO, screen_size - window_size)
		DisplayServer.window_set_position(Vector2i(pos))
		velocity = velocity.lerp(Vector2.ZERO, 2 * delta)
		if velocity.length() < 10:
			velocity = Vector2.ZERO
			is_thrown = false
		return
```

The `clamp` keeps a hard throw from sending your pet off the screen. The bigger the 2, the faster it stops. Once `velocity` is tiny, we set it to zero and the `return` stops happening, so your pet goes back to walking from wherever it landed.

Play the game, grab your pet, flick the mouse and let go. Try catching it mid-throw too. If it drops straight back into a walk, make sure you let go while the mouse is still moving, and check that the velocity lines are inside the `if is_dragging:` block.

That’s it!

## Want more?

`move_toward` can slow it down at a steady rate instead, and `Vector2` can do a lot more. It’s all in the [Vector2 docs](https://docs.godotengine.org/en/stable/classes/class_vector2.html), and `DisplayServer` is in the [DisplayServer docs](https://docs.godotengine.org/en/stable/classes/class_displayserver.html).
