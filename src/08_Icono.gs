/**
 * ============================================================
 *  CUENTAS PERSONALES — Ícono de la app
 * ============================================================
 *  Android y iOS toman el ícono del acceso directo del favicon
 *  de la página. Como Apps Script sirve la app dentro de un
 *  iframe, un <link rel="icon"> dentro del HTML no sirve: hay
 *  que usar HtmlOutput.setFaviconUrl(), que pide una URL pública.
 *
 *  instalarIcono() sube el PNG a tu Drive, lo comparte por enlace
 *  (es solo un dibujo, no lleva datos) y guarda la URL.
 * ============================================================
 */

var PROP_ICONO_URL = 'APP_ICONO_URL';
var PROP_ICONO_ID = 'APP_ICONO_ID';
var ICONO_NOMBRE = 'icono-mis-cuentas.png';

/** PNG 256x256 del ícono, en base64 */
var ICONO_B64 =
  'iVBORw0KGgoAAAANSUhEUgAAAQAAAAEACAYAAABccqhmAAAy3UlEQVR42u2deXxV1bXHf/vcKcnNREISQhIgQQjzrMwyKlZt' +
  'q4JDi1bB2ipaW4fW176+Z54z6sPW1lpbX61a64gVpzoDKijKDCGQEAIkgQxknu9w1vsjAzfJHc65Z7jnJHv50WvuPdPeZ3/X' +
  'XmvtvddmMKnMfGanLb4leqwgWCcB4gQBljFglMXAYhkTYwDEQEA8gGgGsnWeRej92SXM328Bju31d4BjGYJcw+c7htDXAgAW' +
  '6Bn63pf81JTUcgW7HvWuqr7lYVLqi0LUS/D7Br2ulHIxicf2ubdI1MwYEwliPYjOEFEVAcdFAYcZUX4b0Y5tN97YZFaOmFke' +
  'dPGjJcMsVu8KZsVSgdE8BoxiIKvUF8nh5/DLhT9wm/H5m0RRBIpE0Dder/djZnO9/+n1t9VwBaBYiC353fELBeZdZSEsFASM' +
  'IUAI/nJCQRgI1hDHMoQJIUmDPCT8JBHWENdnoRRTYBCYYuUp530YWNGGKheR6GW0y+v1brQK3n9+tPbWUq4AZMiSDUUTmSDc' +
  'aGV0FWPIkPZSOPwcfgPA37euiUQvaLNH9D65ee0t74D5NdO4ArgyL99emxB9k8DwY0GgafLMPg4/h9+A8Pc9ksRiN9GfO8j2' +
  'jJFiBhFVAN995lRMc1PrbVYru50xlhEawmDwS/WVVfApg/qsEfBDw1EyEsAK7fNDgvIkmfWnwnuRFJfQoK5Z6LomQpNI9GxT' +
  'sztvx+23Nw5KBTB//eE4h9Vxl8VK6xiQIq0H5vBz+M0Nf5/r1nhIfLi+w/rkrp/+1D1oFMCy35VcLTBsYKDh0hoRh5/DP8Dg' +
  '97UIGEpcno77ttx4x98HtAJY9mTRBPIKT1sE4XxpPrIEv1qyrywREiZZe0sATEb5JMculPmhmg/1SVVMTFZPKa2upcYldPL5' +
  '5XYYIsRPWtrcN3x1y53lA0oBXJmXb6+JjX5IsOI2xpiDw8/h5/AHtBbrXF7P7VvW/uIfA0IBLH2yaDTz2l4TBJohvaFw+Dn8' +
  'gxL+nt9EUXy/g9gNX6y9vdq0CmDJhuM/tDB6Gozi5VdokIplEhUGk6NcIjn8FM5Qn5xGrPFQn9pKTGonoIrPDwl1rcDnZ5D/' +
  'frr+JlAFkfeqT9fc+YWpFMDMZ3ba4puTnrBY2DqAGIefw8/hD9NqZORyi56fb1lz959NoQBmP1kUH+O1vWcBLQjPbOXwc/g5' +
  '/H2uRR7y/mnz8abbkZcnGlYBzF5flOm0WT9iDOOVDfFovbBH6xl+5miQiob6Qvnv4SzsUd3nV9DedPb5Q8/iBLyi90OX6L1y' +
  '2433NBlOASz43+KxdiZ8xBhGcvg5/Bx+deHviQsQ7e6wuZZ/ufrXdWopAEHpBRY9XHyug1m2cfg5/Bx+7eAHCIxhhsNt/WzF' +
  'sxuSDGEBzP/dsVyHiC8BNlTyS2cSGxeDOi8woi9SihKTuUAJ4ZZDzlCftAYpTemoEF+RGsdRRdGGqhulPr/y2ZQEMb+9rXXp' +
  '9lvyqiKmALp8/m0ARnD4Ofwcfn3g71ECTDzo9nqXfrH2N4rmCoTlAkzLK0mMsVk/4PBz+Dn8+sMPRmBgk6wWy/uLn8uLUqIA' +
  'rHJP+M6TRY42N/7NgImdSQ8kFJgBICnwU5+yS1nYE84MvzD9UAQrR58GKakcvsdJLYe8ob7O/4YZM+l3i1DlkKigSKmiDWc4' +
  'UoaiJTOUg8CAWSLsL4NwBRjCSjYi2wJoc1n+KDDMkaztJPf84azq0xl+NaecSh3nVwg/lMAvqxx6WVkaw2+Kcpw91yIIly1+' +
  '7sHHdIkBLHr02JUWG3sV1D3Dj8PP4efwRwp+X/PRLXrWfbHmt3/WTAHM3XD0HDsJuwSGeEl+m+z1/CosNpG0sCecGX56+aHq' +
  'rOdHSJ9fjh8azlBfOAt7ZAxD6p4yTaO6hqp17SZBXLrlR7/9UnUX4Mq8fLvNy17l8HP4OfyGhB9gsDFiL017Li9RdQVQ6Yx+' +
  '0GJhMzj8HH4OvyHh7/57RAKz/FVVF2Dx4yXjINBeEBzS4A9nPX84C3sCxRqk+t5SlYxeqaUCKU9pfihT4odKrQOmQXzAdMOq' +
  'evn84S+m84jiT75Yc68kRRDSAiDQ0xx+Dj+H3xzwA4BVYBtmP3f/GMUKYNHjx65jDIs5/Bx+Dr854O+6SGwU8z6ryAWYv/5w' +
  'nMViP8IYpYf/IFIqNMyFQ2yAvEiEX3+BZ/jJUTrhZO/Ve1iV+/zhxNlE8qz+fM39/wzLAmBWx50cfg4/h9+c8IMRmGB5fPY/' +
  '8uJlK4DFeSVRAnnXcfg5/Bx+c8LfWRxKd3jF+2S7APMfPXq3RcBj+vpvUoeqBlOD7H+ucbL3yoyvRGTTDhkdBtTsMMLJPaFN' +
  'zIRAbjBx6uc/eqBAkgVwZV6+3SLg5xx+Dj+H39zwd7UZG3mFeyW7AKeio9YCyOTwc/g5/OaGvwdyRqvmv/jbXH8KoN9yYMbE' +
  'm0h2BfT5TuqSXpK4sIckzvAjCc+meIZfmA2y16n9z0l22vGL8ydgRmYSnHYrBMbgFQl1bR346Eg5nt1RCK8YqF7UjF1EIL4i' +
  'uc3IWD5NWvn8oRZvSQFWyjJ6f20/iM8ffGmyhXnw3wBWB40BnP9E4XgShfyzq/3CgB8S4Vdlxx69p/cqgD/IC/z5wnG4YsoI' +
  'MBZ4Ymar24O8D3Zjx8kqDQOXEYJfVo8pp80YFH7JAT815tZ0f0selw0Tdqx+oCigC+Bxsxs5/PrC/7/fn4mVU0cGhR8AYmxW' +
  'rL/0PFwyYQSHn8MvC/5Oy55ZbW66p59p4HNRNvLCur8ClNC7EclZzx/OXn2RmuGnJHahzqYnP184DheMHQ6pwhgwb1QadpZV' +
  'o7K5TQZgCoefzKBoTenza5E6D4GPZWxM4hXnPVn5r+3ufhbA7PVFywFxBIdfH/iTnXasnDICcoUx4JFLZnP4Ofzy4O/837g4' +
  'j/0Hfl0AK8NKDr8+8AOEO86fENLsDyRxDhuunTGGw8/hlwz/WeKFtX4VAAHnEwjECNSVRrL/Z5/vCCDy/aQ+f3edQ/6O7fMJ' +
  '33ODHIu+9xP939vv8/t+dv3DRJ+/gpzD+tYBgRDg3H7P3v95Z2Qq29vhuxNG+ilvsLJ2PSsL8U77ldlfOfscy4Lcr9e5EtoB' +
  'dZ3j9/2if5n9tj+x96eUdgCxq7xi8HfbU95gZZVa1z7H9n1mfywgQPn8lR3k5zcCgzhn7nO/HtdLAcx+8FgaY8iVPNVQarBD' +
  'c22qdHqvkiCUgqmgjOC0WxUpgNTYaBlBqHBSd6sxTq105aEZA35h1LUqm+OG6PnP/s4AXN9LAVgs3gvASODw6wM/AAhM2baM' +
  'FoFx+Dn8cuHvivyzC3tcfwAQmXepEHCChZQHCXNtttQZfiDpk3wI0uAnib4yQaYSk7OeX5kQkzG7kSTWNdOgrmXFJbSq6yB1' +
  'TxI7KpIS75KxV4aiOFt48HcFkqfOe+Hu1O0/erxK6OqN5hkafslBKDM1SLWFwqg3OT2NmetajRWoEuGHseHv7DhggWi7BACE' +
  'mc/stIHRaA5/JBokh5/Dry/83ccSw0UAYLU2RY8hkDVoJZFE+Eniwh5SMaOsaotNlGwhFUJ59qk/phb2RDLqT6rvLbeulbQZ' +
  'Deb2UyR8fiXDw3LqLwD8JAP+nkemBQAgCG5MVKQh+2k1qRVgcvhVS+ahZs9vEPgHVcBPA/hVDPj17fl9/h4+99k7kgTRysZx' +
  '+M0IPzj8HP7w4O/OGWizTbUywtjAF5cDvwqbdgRcFirFJAy0K7HKpmiY6/k7/0sqoy8l2i81Wh0ASsl1zaP9wa8n1+cP0lZU' +
  'gL9TA2CqgJ7kHwaAX3FvpDSHn3bwBw/EaREARBjQyAlY8YCfdrtk6QA/AAFsskBgsRx+neFnHH4Of2ThBwBiyLGCxDgKaNIE' +
  'irRKNb/DmXWm1gw/JWm8pGfykRftD5TlRQH/mi/sUWERVT/XLpi5rHW0P1BHpafPT33+V7tof1ClQkgQQIiN/Ko+A8MfZm8U' +
  'esceFcQs8IcNjdoBP4PBr2PAz68IiBMgkJPDrzf8WsQAOPwcfhnwd1kAVgKc6i7skVhZuszt9zNEJnluf/hDfSRpIwkV0Jfq' +
  'YpFERSs12k8qKlq1fX4mQzHJWg+iYgJPXeAP0XY6l3onCAxk0x1+yb2RRPghEX5oD7+8XWQ0DgYa3cqKJPyyApd65vDTB/7O' +
  '05hd4PBz+Dn8gw/+brEShcqzL+FFGnpuvwwfjCQO9fWJsAY0+0mObxwO+qJkBaVLXUcy2k9a+PxKN+0IY2FPwMMURPt94ae+' +
  'ccCgwRa5Pb+J4dd8xx6dlgNHEv4BFfCLEPwaBfyI+f/dyuHXB/6U2GhkJjiRFheNFGc0h5/DH3H4O12AkD4/woBfq7n9SraQ' +
  'kro2W5of2t/sP3u97KQ4jE9LxDnJ8RiTkoCxQxORGG1Xv8/3XQ7MJK4D0KKujezza7pdl7xl4Nr4/OHD39sC0AJ+SIRftxx+' +
  '6sHve05yjAPnjUzBuVkpmD0iFUOdUdBD7r1gLupa21HT1oa6tnbUt7WjsrkFpfVNcHm9Bqlrk8AvO+CnXw4/reDvUgAc/nDg' +
  'H+qMwoW5GbgoNwtjUxPUm94vQy4el+P3e5EIFU0tKK1vxMn6Rpyob8CJ+gYUVFWjqcPF4efwn73srPV7yVwz/BQuNkH4LzLa' +
  'asHSMen4zrhMnDsiRXFmX72FAJyoa0B+ZRUOVlbjQEUVimtr4RVFmfEVKKxrLXx+tfZFVDONl34Le3r/Kj2uwGat30Mc/uAv' +
  'Mj7KhqunZuOqadma+PKRlDa3B7tPncaXJ05i+4mTON3UxOEfJPCD9SgADr+/cqTGRmH1jBxcNnkkYmxWDAY5WlOLbSdOYtuJ' +
  'E9hfUQGxV6CRwz+Q4AcANnP9bgobFkXDTwgDfrX36vN/PYfVgmumZePG2WMGDfj+pLqlBZ8WH8OmQwU4WntG8/hKYPjlxBq0' +
  '3LRDg736dPP5ye+1uxQAh7/7eufnpOHuxZMwPD4GXM5KQXU1/pWfjw+LCtHqdnP4BwD8XQpgF3H4O6P69144DXNHpnDag0ir' +
  '2413DhfgH3v2oKK5kcNvYvgBgM14ZBfpP8NPrS26VRjiYYTZI1Jw30XTdBu/HwjiEUV8VFSI53bvREld7QDw+dVO46X/wh5J' +
  '9+jzO5vxyE4arPDbrAy3zR+H1TNHg3GmwxKRCJuPHcXfdn2LI2eqOPwmgr/LAthJgxH+GLsFj313FuZwk18VIQCfFhfhiW2f' +
  'o7LHNeDwGxl+AGDTH/mWJPtGTKsZfmquMQ/9cpJj7fjDZbMxLjWBk6uytLndeHHvLjy3e0fndOSI+fxqp/HSdq8+vXz+fjsF' +
  'dyqAwQN/RmI0/nTFHGQlOjmtGkppQz3+uOMLfFJcyOE3KPwAIAwm+NPiHHj2ynkcfh0kKyERa6afx+E3MPxAz3JgOX6UVhtJ' +
  'qL1Lb+/vYqOsePLy2UiLi+Z06iRvHtrf9WrCyeQTKDlsiLZqygSeWsMfWATTwy9Be9ttDL+/7DyMGRrPqdRJOjwefHj0sMKA' +
  'HwWBRUnAj8PvxwUYmPCDEf77gmmYkZHMqdRRPjx6GE0d7Rx+A8MPAFa/WUsk7RwbKjuKnLz9UjL5hGpA/q938fhMXDI+kxOp' +
  's/yrYF/X4hS9fH6t0nhRcPCkpniUmcATjEIcQkGuHeL6PnUrqDO9V6scfsrgT4uLxj1LJnMadZbjdTXYd7p84MMPGfBDJvwa' +
  'BPz6wt8/BjCA4BcYw0PfmYH4KBsnMhLBPw6/4eEHACupAr8OqaUAWckYL52YiRmZ3O/XW9yiF+8WHuz/XmRF+yUMD4edwJOC' +
  'mNtm9/nlwX/WAjAD/DKSeTisDLfMHcdpjIB8dqwQdW2t8t8pQwiLUknAL5yp6AMf/k4FMMDgBwirZ4zGsHg+3h+R4N+h/Rx+' +
  'k8Df6QJQoA00lOSS13qX3sDKJCHKjjXnjeEkRkDKGuvxTdlxEIkSc0CQSgt7IAN+jYf6+n0dCn5oG+2n4McIkuBXZZwf8nr+' +
  'MOAHgMsmZSHOwQN/kZC3CvZDHOzwQyb8Eer5+yiAgQE/A2HllFGcxAiIVxTxdsF+Dr+J4AcI1t47zGo5w0+rXXrPfj93ZCpG' +
  'DonlNEZAvjhRjMrWJum+f9Cou9rR/sA7OweFX84uvSbx+fsqTcFw8CvYsWfVVN77R0reLNgHRVO2Q/bUcqzFYD2/RPgx8OH3' +
  '7wKYFH6HVcCC7GGcxAjImdZmfHnyKIffZPADvUYB1Jg4Ec4uvYEWaUiHn0CYkTkUUTYLpzESvf+hvfD0bEaqpc9v5DReKsLv' +
  '93JSov2QBr/PsYJ0bapGz68+/N1/zxuVOujAa/d4Iv4MIhHeKtjH4VcT/rB6fonw9xHrQIAfAOaPSjMsqCfrG5FfWY3D1TU4' +
  'XFWDk/UN+PfaaxRf97ynnobTYUOq04mRQ4YgZ8gQjE5KQk5yErKHJCHGpv1w6Ddlx1HWWM/hNyH8nS5ApNJ4AWFG+9Fj9ndL' +
  'QpQNow2U7KPD48WXx8uwufgEdpSWo6KpJYTCC0+IEZpdLjS7XDhWV4vNPvUmMOCc5GTMHJ6BacOHY+bwDKTFxqle1o0Fe/os' +
  '+w1zi25Nov0S4ddoSS/JXdKrg8/v3wKIBPxhBfzQr+cHCDlD4wwB/uHqWvxzTz4+LipBs8sNeXkLFamCfp8iAYVnqlFYU42X' +
  'D+wBAGQmxGNJ9jlYljMG04dnKN7evK69FZ8dO6Icfk0Cfkp6fim9rfkCfv5+t5odfjAgJymyCuBARTV+v20Xdpws918eneEP' +
  'dN+yhga8uHcXXty7E0OiY7AkezQuGjsOszNHhqUM3jl8AC6vh8NvUvg7XQBSMrc/0AQLOS9Sus9PAVJLRcoCqG/vwPotX+Pd' +
  'gqN9ih/GwpRw0CcxcJ2z4C5WbWsLNubvx8ZD+5CVkIhVE6fi8glTkBQtfVPUN/J390/62W/+uZppvKQtBjONz68l/EEPI18X' +
  'QGrPr+8uvcECfn2vlx0BC+Cb0tP4jw+2oKq5NTiEGsEftM5l1nVpQx2e2L4Ff9zxOZbljMVNs+Yhd2jwUZU9p0txrO6MDgE/' +
  'Dn9Y8Ev83Wp2+AFCUrRDV/jfPVyM3374OTyiGCb8ZBj4fb93e734oOgQPiw6hEXZY7DuvAWYkJoeoPffw+E3OfydLoAq8EuN' +
  '9oeIIZBEs5/67vOn3+q/TYeO4j8/2AoK1oilTqhSjD2FCX/w90YANpcUYsvxQizLGYs75i3DqMSknqs1uTrwwdGDZ+8fyU07' +
  'FEf7A8CvarQ/2LUlwE/q+fx9ry1oDr9K4/zBGobTbtUF/p1lFbj34y9Cw29os19KgK7zegTCJ8eO4PKX/4wnv96Mdo8bAPBe' +
  '4YGu/zfSjj1G7flhmICfv2sLZocfAJw6WACtbjd+/cFWuL2icvgZqasENIDf9zeX14tndn6B7/3zaWwpKcTG/N0c/gEAf6cL' +
  'QDIjt5pk8gk8yUeKP63HGoA/fbUH5Y3NUD9lmgL0KXS0P/TkGOnbdZU11GHduy9DdrRf7Uk+ISEanAt75JeTIISnxbWDP5xd' +
  'ZNweUVP4G9o78Mq+w1A/cYpCURDwg+y6hs4BPw6/1vD7uADmhR8gtLrdmiqANw4cQavbZSz4weHn8CuDv9MF6MkIpM8uvUqi' +
  '/YEaZKvbgyQNFcBHRSXwO2Eq6C6zUiZUKcWfNPH5g8OqFH4ogD/SCTw13q5LTrRfThPqdby/fQF03KhTacDPnxZsdWm3LLap' +
  'w4WDFdUhei7I6Pm1sAA4/GHBP+B6/lDBR3/7ApgcfoBwpqVdMwVQWF0LkUhl+DVeD8Dh5/BLgB8IuTuw1IahB/yBG+SJukbM' +
  'G6VNOrDj9Q0q+fwawC9rZ2c5LhYFMU11jPZrtaR3EPv8oS0AWQG/yMMPEE7UN2noAnRoAD+pqQFUDvhRkAaqd8CPr+rTEv7+' +
  'MQATwt9tAWglbW6PQeEHh5/Drwh+wO/uwBJeuqJoP8IwRYNPPDlcWaeZAnBYLF23VWNrtGAz48JBXzSwzy81ZqKDz28k+Pu5' +
  'biHgJ5nlJOnwE6O+uwNrHfCDJg3ydFMzTmrkBsRFOdTt+ZnKFgCH31zwG6Tn7y6nYHb4uz+/La3QRAGMGhLP4efwD0j4O10A' +
  'Tef2U1hz+wNXROAG+fXJCqycrP6uwLlDkyEwgpcI4Y3zS9kgJVwXgKQp57BcLKmuXbDr6RXt12NJr8JJPlLjOTrC3z8IGIFk' +
  'HmrADwBflJR3rdRTV+KjHJiSnmY4+GVbZrJ6fqnv2AgBP7NM7zUe/F0KwPzwA4S6tnZsLi7VxA34/oSxKsOv83oADj+HP0A5' +
  'BQKBIMLvJxGI4POJ/t+B+n0Pf+fAz7n+PuF7HwKR6P8Tfb8nbDxQqJECyMWQ6Kiz5UGwcvh7xv7Prwr6gd5Pl3sQ8pPBz29+' +
  '2gHr2z4CtBkWpC31ul6gZ/L9t+s7Bj+/BTiHSTjG51+RBf+91/lM4jP0Oz7UP931FuT3vv+wEL/3u4JvO+z9ryA9dbOePX94' +
  'QajPS8r9JOlULjE2G+5aOFdBwE/H9QCGCPgF6/kxiHp+AwT8ZE0EMjH8AOAVvfjrjv2aWAGrJk/ARbmjOfwc/gEDP0B+dgdW' +
  'LdqPiDTIf+4twNrzJiM9zqmqAmAAHlqxDCcbGpBfWaUQfjVHAdSG3+d3Hu2P0JJedSb5SFFygjYBP0SsN3J5vXhq+25NrIBY' +
  'ux3Pr7oc09LTlMHP1HwqjeDnAT/z9vwyyikMJPi7j33jYCHyK89oogQSohz4x1WrcNXkiQrgJw4/hz/i8IMBAgWLJocV7Q8S' +
  'uff9BIU+pud6IZ6tzzN6vF7c+e5n6PB4NVECDqsFD164HM9c9j0Mi40NGu3vX2YVRwEQzshKkNELqB3tD3aMv5GBcKLgZKBo' +
  'f4h7MInP4PdZQl0/vHIKkR3nD9XzQ1bP7/t3cU0dfr9tJ7SUpaNz8O8112Pd7NmIttkQ3pwKNYKARgz46dXzg/f8CsopDET4' +
  'uz//75t9+PJ4maZKINZux50LFmDzj3+Mm2fPRmJ0lE7wg8PP4VdcTitFZG6/uj5/oMbmIRG3bfoQr6++HGOGJmmqCIbGxODu' +
  'BQtx6+w5ePtwAd44eAC7T5VpCn/QhK6K6hr6wA8e7Vcl2q+gnILxen514O/+/6aODty48T1Ut7RCD4m22XD15Cl4/Qer8cna' +
  'm3DHvAWYMiwdgkytrsgCMAv8POAXsZ6/+3frQIa/+97ljY1Y+8a7eP7K7yIpJhp6SfaQJNw2Zz5umzMf1S0t2FxyFJ8dK8K2' +
  'EyUcfg5/xOEHADbq/o2kHH4YFn7fv0cnD8ELV30f6XGxiKR0eDxwWJVvaJrzxH8NMp9fX/hjbA6kOROR4IiBw2qDhQn9jvGI' +
  'Itq9LtS2NaOipQ4e0aMD/FCtnMJggR8AimtqceVLb6Cktj6iCkAN+AdfwE8/+AXGkJM4DFNTs5HuHIIYm8Mv/ABgFQTE2qIw' +
  'In4oZqTlIMWZYBr4uxTA4IC/+/NUYyNWvfQathw7joEhHH614R+fnIVhzsTOQ5l0OK0WC8YMGY6MuGRTwA8AVgoCv7Gj/eH4' +
  'rJ2ftW3tWLtxE9bNORd3LJgLC2MmRV/UCX4MGrN/ZEIa4h0xnd/KgN/3sBFxqWh1u1Db1hS8nDpG+wOdbElcdmWe+QJ+4cPv' +
  'e71vy8rxTWk55mRlIj7KYToFcPHYSRiTnIooqxUVzY1weT0cfgXwO20OjB6SLrvn9ycJ9hhUttT7DNVGPuDnN6458oHXaTDC' +
  '7/tblNWKm2fPwrrZ58FmsZjSGvCSiD2nS/HpsUP45NghHK2t5PDLhCI7IRXpsUmK4e+W4w2VONVcY1j4wQA24v7XyDzwk+rw' +
  '+35OTEvBQxdeiKnpw2B2OVpbhfeK9uGtw3tQUlfFfX4J15+eloNomz2M2Iv/35tcbThQfTxs+KH5kCZ1KwAOf8+4KCMsGz0a' +
  'dy9ciHEpKQMiTFhUW4k3D+3ExoKdqGpp5PAHkDkZuRAkxYOkjfN7RRE7Th8xLPwAYElYuiqPw9/7vsfq6vDyvr0obWjAxLQ0' +
  'xDscplYAydGxWDBiLNZMPx8TUoajpq0ZZY01HP4+zzIiPkU1+IHOEYXSpjOGhb8zCLh0VZ6e2XuNDn/3dwTgUFUlXtizG0dr' +
  'azA8Lh7D4uJMrQgExnBOUhpWTTgX3xkzFUQiiusq4BY9gx5+AMgKqQDkz/ArbT5jKJ+/7++WxKUr8zj8gZ9NJBFHzlTjlf17' +
  '8fmJEjjtduQkJUs0FY0rQ2PisCx7In4waT4AoOBMGdyid9DCH1oBhDe9t7TpjGHh97EAOPxSyny6qRHvFx7GC3t24mR9HRKi' +
  'ojE8Pt7UiiDaZsfCEePwg0nzITABB6tOwiOKgzJvf2AFEP7c/k4FYEz4O2MAS7pcgEHs80sr89m/2z1uHKg8jdcO7MH7hQVo' +
  'cXUgLTYOCVHRplYEC0bk4orxs1HWVIujtRUYbGm8suKGqgo/AJQ2VhkWfgBgI+77J3H41dgdCRiRMATLR4/BJbkTMTMjEwzm' +
  'dRO2lx7Bf25+BcfqKgYF/AAwL2O8qvADwPbyQ4aFv9MCWLoyj8OvHH4AaOhow57T5Xjt4G68sn8Pimqq0Op2ITnGCafdbioF' +
  'kJUwFNdMnI8Orxt7TpcMePj7uwDK4e90AaoNCz9AYFn3v0QcfnX3RfR3ztihqZg/Ihtzs3Iwc3gWUpzmGVH4tOQA7vzo76hr' +
  'bx6w8APA/B4LIIzU7QGG+rYFsACMAD+AbgXA4dcSfn/XO3nXg6ayCE411eG2D/6KnaeLByT8ZxWAevAHUgBGgR9M0u7AHH61' +
  '4Vc/Maj2MjxuCF694k58d+ysAQm/2j2/kc1+32t3bQ0WaMsniWCRDPhJIvwkEX5ZzygBfpLo85NE+Mn88HeLzWLFH1b8GAkO' +
  'J17cvzU4/CZM4ElyX4+EJb2+W0BoX04Z8Hf9r8B7/vACfsp6fvMqAYExPLTkh/jZeRfznt/EPX/P++Twmxf+de+9gH8V7EKL' +
  'u0N3RfCrud/HDyct5PCbGP5OF4DDr6PPr64SePvILrx9ZBecNjsuzZ2OH0yai1nDs3VTAg8uWY1TzbXYfPzggICfZMc2Qr9H' +
  'kYmGhb+3BcDh1w9+lXcHbvF04NX8r3DZqxtw6cuP4Z3C3fCSqLkCsAoC/nzxzRifkjkAe37l8MPAPb+PAuDwmxn+vvfdW3EC' +
  't7z3f1j2wgN4t3C35krAaXPgqYtugsNi4/CbDH6AIHD4IwG/SnGAIPc9WluJm997Fqvf/ANKG2s0VQJjk4bjrjnf4/CbDH7/' +
  'QUAOvzngl/JsALaePITlL96PNwq+1lQJ3DxjBc5NP4fDbyL4z7oAHH6d4ddSCfQvR4u7Hb/48O/I2/oaRNJmCFJgDP+z6Bq/' +
  'C6A4/MaEP7QFwOE3Pfy+xzy751P88pMXNFMCU1JHYcXo6Rx+k8Af3ALg8GsIvxZKQNr7eDV/O9Zvf0szV+BXcy7r2kaLw290' +
  '+LvWAnD4Bwv83fKnbz/ApyUHtAkIJg/HitHTOfwmgB8ArBz+SMCvtgkuL4cfAfj15pewNes+RFvVz1NwzYT5eK94p2pQOG0O' +
  'pDmHIMERgyirDYLQf6NOryii3eNCTVsTTuu0S29o+GFo+PvHADj8Ax7+7gZwqqkWL/Qs6FFXFo2chDRnomL4BcYwesgwTE3L' +
  'QXrsEMTYHX7hBwCLIMBpj8KIhBTMGjYaqRrv0jsQ4O+cB8Dh1x9+RhGFv1ue379Fk4CghQlYmTtXMfwTho7AMOcQ2Xv1WQQL' +
  'xgzJQGagHH8cfvSeB8DhNyH8UAQ/AJxsqMbeyhJNrICLR89QZPZnJ6YhwREj0+fvLSPjU5EcHcfhD1JOgcMfCfgp4vB3y+cn' +
  'D2miACanjkKcPVqRz68E/m4ZnZjeNSrB4ff3u8DhNyn8AetEToMhHKg8oYkCsApC18xA+VHwVGeiKlt0A4BNsGKYv3gEh79b' +
  'AXD4Byv8AFDsN+23OjI/c1xYUCQ6nCpOnaY+bgCH348FwOHXF36t5gLIgx8AzrQ1aaYApqSOCguKKKtNNfgBIMbm4PAHEIHD' +
  'P3jhB6BpNqFRialhQRFoqC/curEwC4c/sALg8EduazS1Rf6mHRZBu92L0mOHIKrfRCM1ZviFoRg5/P3PZiR1KjCHfyDCDwbE' +
  'dw+1aSAMDCP77rbD4TcM/P4tAA6/DvCTIeAH0D9AprJkxidz+A0Kf/8YAIdfH/iZMeAHgIkpWZoqAKctisNvUPh7WwAcfh3h' +
  'J0PADwBTUkdqrAAcpoCfBiH8Zy0ADr8J4Ydi+BmAC7KnaqoAYgIpAA5/xOHvVAADCP5YuwMTU9NMAD9FHH6AMCM9B1nxQ/W3' +
  'AAYL/DA2/P1jACbv+S8bPwnvXfdT/Ob85bBZLAMbfiiDHwBumXERtBbqu9qQw28Y+HvHAAaA2X/ttFmwCgLWzV6Id679Ccan' +
  'DDMo/BRx+KekjsSK0dM0VwDN7nYOv0Hh78oHMDDgn5aegUmp6T1HTkpNx/vX3YxfzF0Mu9XK4fc5xm6x4vHlN/jN4Ku2NLna' +
  'ZcJPHH6d4O9jAZg74Hft1P771tssFty9YBm2rL0dF4+dyOHvkt/MX4kJQ7Ogh7S42g2Vw4/D3/t8YSDAH+dw4HvjJgUs7oiE' +
  'JPzlez/EG1ffhMlp6QaAnyIG/9qpy/DjaRdAL2n2tHH4DQq//yCgCYf6Vk6Yihhb6OSWc7Ky8d61t2HDRaswKjF50MG/ZupS' +
  '5J1/DfSUU021JoGfBh38YH2zApt0nN+f+R8w6skYrpo0EysnTsd7hQfw1DdbkF9Vri/8TCNXIAD8VsGC/1pwJW6ctlxX+N1e' +
  'D040VkUcfnD4/cIPAFazwz8rIwvjUtJkN04LE/C93Kn4bu4UbD1eiKe+2YyvSosHHPxjk4bjdxfeqPmMP39S0lAFj+jl8BsU' +
  '/i4FYO4ZftdOPVchNwyLR+Vi8ahcHK2twmv532LjoZ2obG7UEH7SHP4ERwxunXUxbpy2zGfrbn2lqO4Uh9/A8HcqABPDnxgV' +
  'jUtzJ6rWYM9JSsVvFl6CexZ8B58fP4LX8r/Fx8cOot3jNg38KTFxuHbSItw4bTkSo5yIpARWABx+I8B/1gIwIfwAsGridJ/0' +
  'UeqJhQlYkj0eS7LHo93jxtdlxfis5BA2Hy9ASV2VCvCrOxXYKliwIGs8rsidjUvHzILdYoURZHt5AYffwPAD5BMDMBn8DAyr' +
  'ZQT/wpUoqw2LR43D4lGdCS6P15/B1hMF2FtxAvsrT6K4rtLHz9URfgArx83F/KxxuDB7asR7+77S6u7AN6eLOPwGhj+EBQBD' +
  'r+qbnTUSY5JTdG/YoxKHYlTiQlw/dSEAoM3jwqHqcuyvPInDZ07hVFMdyptqcKqpDs3uNs3gB4DfX7gWRpXt5QVwez0cfgPD' +
  '36UAzAd/57z/cw3R0KOtdsxMz8bM9Ox+vzV2tOF0cx2qWhrQ7GqHR/SisaMN7qCR8YEhW0sPcvgNDn8AC8D48CfFxODiMRMM' +
  'D0G8IxrxjmjkJg/HYBIvifiwZI+B4AeHP8A9BLPBDwZcPWmGYQJdXPrL5hP7Ud5Uw+E3OPxdCsBc8DMAP5gyi1NmYHkxfwuH' +
  '3wTwg/kuBjJJGq8FI3OQM2Qop8ygcqq5FptP7OPwS3qWyMJ/1gUwUQ6/1VPO5ZQZWP5+4BN4IXL4TQB/Z0IQE8GfEuPERSYI' +
  '/g1WqWipw98OfMzhNwn8Zy0Ak2TvvXryLFgFCyfNoPLojo1o87jMCT8bfPB3KQBzwM/AcM3kmZwyg8rhmjK8cWQbh99E8Hdb' +
  'AB1myNu/KPucriQeXIwmBMJ/f/kSvCRy+E0EPwCvAIj1Roe/c9nvbE6aQeXZfR9hW/khDr+54AeADgFg9UaHP9UZh+U5uZw0' +
  'A8qR2nI8suMNVeHvsSRUgt9vUhI/8Hv6WTDK4O+8r2Hh71IARA1Ghh/oHPrjwT/jicvrwa0fP432foE/ZT1/m7tD1Z7f1WtR' +
  'UuCev83ToWrP7xLdRoYfABoExlBvZPgtjOGayXzs34h+/y+3/A0FNaWqm/3V7Q2qmv11Hc2SzP4zbY2qmv297ms8+AFQjUCE' +
  'YqPCDxCW5OQiIz6RE2cweeir1/xE/dXJ3lvZWg+X16sK/ESEypY6ST5/ZWsdXKJHFfg771trZPgB4IxAgphv5F1695w+gc9K' +
  'DnPiDCTPH/wUf9rzvibwd/vOxQ2nFcMPAKdb6tDq6ZAU8POIHhTXn1Il4He6tbbzvsaFH2BUYklcvjyagDVGhB8gtHnceKtg' +
  'H9o9LszNyoHABE5gBOWNI9twz9bn+vazqsHv64+LICQ6nGHDX9fejKK6clnR/jZvB0QiJDpiw4a/rqPrvoaGH2BgL1kSly1r' +
  'JMbuMSL8voX69tRxfFpSgJnpI5HijOMkRkD+su8D/HrrC6BQG52otGlHo6sV7V4X4h0xsHQrfolm/+mWOhTVlXddW95QX+d9' +
  '3Yi3O8/eV6LZf7q1tvO+fZ/JYPADAAQ8yQAgY/3DJ0HIMir8vp9WgeEnsxbh7nkreE4AnYRAePir1/HUnvc0M/uD3d0mWDDM' +
  'mYTk6DhEWe19RoQ6z/eKIjq8btR2NKGqpV6y2R8s4Ndz36iu+zJLv3J6SUSH14Xa9iZUtdaZwOw/+43IcE6nAnjk4RcButbo' +
  '8Pt+jk1Ow31LL8eCEWM4oRpKm8eFuzf/H94q+joi8IcFhYSAXyj41SqnUeEH4Kpw2mIsAJCwfGk0wFaaBX4AqGlvxhuHdqKw' +
  'pgLT00ci3hHNaVVZ8s+cxA/fecxPem8Ov8nhB8Dym6/d+CcrAIhWx0fM0yGie3GQweH3ve+7hXvxYfEBXDXxPPxy3sUYGhPL' +
  'yVXB5P/b/k/wwFev9J9Ew+EfAPADjMQtAGABgKaPPmqNX77sUoAyzAR/jy9DIg5UluKlA9vhJS8mpGTAYbVxksOQkoZKrPv4' +
  'afz94Cd+Fvdw+AcC/AAgMPZI06bDh3uiGgnLlmRAYIvNBr/vMS6vB9tLC/H3fV/gTGsTJgzNQKw9ilMtQVrdHfjD7ndx68dP' +
  '41h9hepQcPiNAz9Aos3uubXhzaL2nkMyHnpoLCzew52nmQ9+f/d1WK24LHcmbpi2CJNTszjlfsRLIl4t+AKPfrMR1a0NmkDB' +
  '4TcU/ACwq2LNpln9DstYf/8WgBYNBPj7bSM+PAc/nDQfl4ydDqfNMejBb/O48GrBF/jL3n/jRFO1ZlBw+A0HP8DweMUNm34J' +
  '9OwM1BMZ+BsIiwYa/ACw81Qxdp4qxm+3vIKLz5mOK8afh3mZubAKg2tm4Zm2Rjy3/xM8f/Az1LU3aZ69l8NvMPgBiEx40++j' +
  'ZG7YEE3u5lMAJQ4k+ANdb0hUDFaMnoaLz5mBuVljEW21D0jo2z0ufHJ8H/5V9BU+O7G/K7JPHP5BCD8YjlZcv2ksWOeX/U7J' +
  'WJ/3FMDWDXT4+1aq3WLFjPRszM8ah/lZ4zBjWLapcxC0e1z46tQRbCragQ+O7UKTq83P++LwDyr4O4+7t+KGTfcFfKT0xx8Y' +
  'KXg9hQDsgwV+fxUZY3Pg3OHnYH7WOExPG4XxQzMNtwW3r3hEEXurjmFb2SF8WVaAXRVH0eF1+y8nh39wwg+QyNiYqhveKg76' +
  'WBnr8/4GRmsGK/yBfk9zJmJccgYmpGQiNzkD44ZmYExSOhwWfecctLo7UFhbjvwzpThcU4aC2jLsrypBi7s9dIPh8A9W+AFG' +
  'X1bc8PZC36/8rqZhIh4iC64DyMrhP3tOZUs9KlvqsbU0v9cRSdFOpMQkID12CFJjEjAsNrHn71h7FOIdMWAMiLfHgDGGBEcM' +
  'APR8NnS0AADq21sBBjS0t6DD60ZlSz0quu5Z2VKH0y31ONVUg5ON1RCJ5DcYDv8ghh9gTHgmaNF7WQGP3vs8QD/i8IeqMYow' +
  'FBx+Dr+UMtKxipGNuViypdfc7sBjYBb2IEAuDj+Hn8NvdvgBRnikL/xBFUD5XXmFDPgdh5/Dz+E3N/wAypKcjuf9nRV0FozY' +
  'avkfACc4/Bx+Dr9p4QcBj+Vf9bpLtgI4lZfXykB3cfg5/Bx+c8IPUIktxv7XQGeHnAdb9qsHN4LhfQ4/h5/Dbzr4QcR+XnbV' +
  '621hKwAAEIjdDqCJw8/h5/CbB34Ab1eu2fROULalKIDSXz1QDEa3cvg5/Bx+08DfRgL9ImTnDolSfvfDLwL0Dw4/h5/Db3j4' +
  'QYweqPzROyWqKQAAcMVE3QJQIYefw8/hNy78AL6ubE9/TJJ7L0cBVN+a18xEug4gF4efw8/hNyT8ZyxW65X46V/cqisAACi7' +
  '59FvCOz6zjty+Dn8HH4DwU8E3Fh+7ZtlUnkOa8F708fbDsZfMN8ChkUcfg4/h98Q8APEHq1c8/ZTclgOOx9W+d2P3suAlzn8' +
  'HH4Of+ThJ7CPKlxp/yWX4/AT4jFQQrPzBoA2c/g5/Bz+CPb8wE4xxr5Sqt8fsmhyJHPDHUkQ2UcEzOTwc/g5/LrDXwjRvaBi' +
  '7b+rw+FXcUrcsjufqLV7bMsg0A4OP4efw68r/KdAwopw4VdFAQDAsf9Y3+Bw2VcA4tccfg4/h18X+E+T4F1Rseat40rYZVBR' +
  '0h6722m1eN4F0WIOP4efw68Z/Me8Fqyovu7to0qZVXVXjMpfPt7i8VovBcObHH4OP4dfE/h3QnTPUQN+1S0An+dlmRt+9isC' +
  'Hgbz3WuQw8/h5/CHXUaGz1wW9+W11/67US1UtdkXi4HK7vrDeoCuBqiVw8/h5/ArKiMx0JMV7cMuUhN+7SwAH8nacNssEbQR' +
  'wAgOP4efwy+7jGdA7PqKNZve14JPzXfGLL3zjzvbrMJkAH/h8HP4OfxyykjfgIRztYJfFwvAVzI33Ho5QXwGQAqHn8PP4Q9Y' +
  'xlZi9GDliKZH/aXyNq0CAIC0x25OtVnxFwK+z+Hn8HP4+/3+Nkj4udLxfcMqgG4Z/sRNyxnY/wKYwuHn8HP4qQyM3VFx/aY3' +
  '9OQwYgoAAPDalZbMU4lrRbD7GGEYh5/DPwjhLyPgMVuM/a/BsvcOTAXQJSlPrYt1dHh/SUz8GYAhHH4O/8CHn44xwiNJTsfz' +
  'gTbtGDQK4Gx84Dqn1RZ9LYF+xoCJHH4O/wCDn8BoG2PCM6dH1L+idYDPdArAt5oynvzpUiaKPyOGSwGycPg5/KaFn+EogBdJ' +
  'tP6jcu3GY0ZCzZgKoJdVcHOq1epZCYZVAM4HYOXwc/gNDr8IYA8YNosi/lW1dtN2o/JleAXgK0lPro6P8kYtFQS2nIB5ACYD' +
  'ZOXwc/gjDL8LYIcB2ioAn1nt7q0nV79XZwamTKUA+srwZ34SwzrEKUQYD6JcJiCHEYYRkAoglRgxAIkcfg6/AvibAHgAagJQ' +
  'DeAMMXZcAApJoAKRUFgVYzuOq173mpGh/weMuI8lMmjWbgAAAABJRU5ErkJggg==';

/** Sube el ícono a Drive y devuelve su URL pública */
function instalarIcono() {
  var props = PropertiesService.getScriptProperties();
  var blob = Utilities.newBlob(Utilities.base64Decode(ICONO_B64), 'image/png', ICONO_NOMBRE);

  var id = props.getProperty(PROP_ICONO_ID);
  var archivo = null;
  if (id) {
    try { archivo = DriveApp.getFileById(id); } catch (e) { archivo = null; }
  }
  if (archivo) {
    try { archivo.setTrashed(true); } catch (e) { }
    archivo = null;
  }
  archivo = DriveApp.createFile(blob);

  try {
    archivo.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (e) {
    throw new Error('No pude compartir el ícono por enlace. Si tu cuenta tiene restricciones ' +
      'de uso compartido, ábrelo en Drive ("' + ICONO_NOMBRE + '") y compártelo con ' +
      '"Cualquier persona con el enlace". Detalle: ' + e.message);
  }

  var url = 'https://lh3.googleusercontent.com/d/' + archivo.getId();
  props.setProperty(PROP_ICONO_ID, archivo.getId());
  props.setProperty(PROP_ICONO_URL, url);
  return url;
}

function getIconoUrl_() {
  return PropertiesService.getScriptProperties().getProperty(PROP_ICONO_URL) || '';
}

/** Le pone el favicon a la página, si ya está instalado */
function conIcono_(salida) {
  var url = getIconoUrl_();
  if (url) { try { salida.setFaviconUrl(url); } catch (e) { } }
  return salida;
}
