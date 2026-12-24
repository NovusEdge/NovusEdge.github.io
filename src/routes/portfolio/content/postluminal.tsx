import type { ProjectContent } from './types'
import { Term } from '../kit'
import { ShaderWipe } from '../../../components/shader-wipe'
import { PostluminalResults } from '../../../components/postluminal-results'

export const postluminal: ProjectContent = {
  lede: 'An 8B model that ports Shadertoy shaders to Godot 4. Every port is rendered next to the original, and it passes only if the pixels match.',

  sections: [
    {
      id: 'see-it',
      title: 'Real shaders, original and port',
      body: (
        <>
          <ShaderWipe />
          <p>
            Neon Drive is a miss, kept in on purpose. 9 of the 27 real shaders still fail on the first attempt. The
            ones below all passed.
          </p>
        </>
      ),
    },
    {
      id: 'results',
      title: 'How it is checked and how it scores',
      body: (
        <>
          <div className="pl-steps">
            <div>
              <h3>Render</h3>
              <p>
                The original GLSL and the Godot port are each drawn on Mesa llvmpipe, at two sizes and three points in
                time.
              </p>
            </div>
            <div>
              <h3>Compare</h3>
              <p>A port passes only if its frames match the original's pixels.</p>
            </div>
            <div>
              <h3>Retry</h3>
              <p>A compile or render error goes back to the model, which gets up to two more tries.</p>
            </div>
          </div>
          <PostluminalResults />
          <table>
            <thead>
              <tr>
                <th>Items</th>
                <th>Base</th>
                <th>Postluminal</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>21 real shaders within the output budget</td>
                <td>9.5%</td>
                <td>81.0%</td>
              </tr>
              <tr>
                <td>All 27 real shaders</td>
                <td>11.1%</td>
                <td>66.7%</td>
              </tr>
              <tr>
                <td>525 items from a writer it never trained on</td>
                <td>59.6%</td>
                <td>95.8%</td>
              </tr>
              <tr>
                <td>1,800 fresh generator items</td>
                <td>27.3%</td>
                <td>99.9%</td>
              </tr>
            </tbody>
          </table>
          <p>
            These are first attempts at temperature 0. The fresh items come from the same generator as the training
            rows, and a rule-based converter alone passes 62% of them, so the real shaders are the better test. It
            only handles single-pass fragment shaders, with no buffers, textures, sound or cubemaps.
          </p>
          <p>The full eval takes about 50 minutes on one H100 from a clean checkout.</p>
          <Term>{`bash postluminal/eval/run.sh NovusEdge/postluminal-ministral-3-8b "1 2 3"`}</Term>
        </>
      ),
    },
  ],
}
